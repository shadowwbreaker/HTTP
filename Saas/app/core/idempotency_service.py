# backend/core/idempotency/idempotency_service.py

import hashlib
import json
from typing import Optional, Callable, Awaitable, Any
from datetime import datetime, timedelta

from fastapi import Request, HTTPException
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from core.logging import get_logger
from core.models.idempotency import IdempotencyKey  # твоя модель
from core.config import settings

logger = get_logger(__name__)


IDEMPOTENCY_TTL_SECONDS = 60 * 60 * 24  # 24 часа
LOCK_TTL_SECONDS = 30


class IdempotencyConflict(Exception):
    pass


class IdempotencyService:

    def __init__(self, redis: Redis):
        self.redis = redis

    # ===============================
    # PUBLIC ENTRY POINT
    # ===============================

    async def execute(
        self,
        request: Request,
        db: AsyncSession,
        handler: Callable[[], Awaitable[Any]],
    ) -> Any:

        key = request.headers.get("Idempotency-Key")
        if not key:
            return await handler()

        if len(key) > 128:
            raise HTTPException(status_code=400, detail="Invalid Idempotency-Key")

        payload_hash = await self._hash_request(request)

        redis_key = f"idempotency:{key}"
        lock_key = f"idempotency:lock:{key}"

        # 1️⃣ Check Redis
        cached = await self.redis.get(redis_key)
        if cached:
            cached_data = json.loads(cached)

            if cached_data["payload_hash"] != payload_hash:
                raise IdempotencyConflict("Payload mismatch for same Idempotency-Key")

            logger.info("Idempotency hit (redis)", extra={"key": key})
            return cached_data["response"]

        # 2️⃣ Acquire Lock
        acquired = await self.redis.set(
            lock_key,
            "1",
            ex=LOCK_TTL_SECONDS,
            nx=True,
        )

        if not acquired:
            raise HTTPException(status_code=409, detail="Duplicate request in progress")

        try:

            # 3️⃣ Check DB fallback
            stmt = select(IdempotencyKey).where(IdempotencyKey.key == key)
            result = await db.execute(stmt)
            record = result.scalar_one_or_none()

            if record:
                if record.payload_hash != payload_hash:
                    raise IdempotencyConflict("Payload mismatch detected")

                logger.info("Idempotency hit (db)", extra={"key": key})
                return json.loads(record.response_body)

            # 4️⃣ Execute handler
            response = await handler()

            response_json = json.dumps(response)

            # 5️⃣ Persist to DB
            db_record = IdempotencyKey(
                key=key,
                payload_hash=payload_hash,
                response_body=response_json,
                created_at=datetime.utcnow(),
                expires_at=datetime.utcnow()
                + timedelta(seconds=IDEMPOTENCY_TTL_SECONDS),
            )
            db.add(db_record)
            await db.commit()

            # 6️⃣ Cache in Redis
            await self.redis.set(
                redis_key,
                json.dumps(
                    {
                        "payload_hash": payload_hash,
                        "response": response,
                    }
                ),
                ex=IDEMPOTENCY_TTL_SECONDS,
            )

            logger.info("Idempotency stored", extra={"key": key})

            return response

        finally:
            await self.redis.delete(lock_key)

    # ===============================
    # HASHING
    # ===============================

    async def _hash_request(self, request: Request) -> str:
        body = await request.body()
        method = request.method
        url = str(request.url)

        combined = method.encode() + url.encode() + body
        return hashlib.sha256(combined).hexdigest()