# app/api/v1/ws.py
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from typing import List
import asyncio
import json

from app.schemas.ws import BotStateUpdate, BotTradeUpdate
from app.models.user import User
from app.api.dependencies.auth import get_current_user

router = APIRouter(prefix="/ws", tags=["ws"])


class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, List[WebSocket]] = {}

    async def connect(self, user_id: str, websocket: WebSocket):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)

    def disconnect(self, user_id: str, websocket: WebSocket):
        self.active_connections[user_id].remove(websocket)
        if not self.active_connections[user_id]:
            del self.active_connections[user_id]

    async def send_personal_message(self, user_id: str, message: dict):
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                await connection.send_text(json.dumps(message))


manager = ConnectionManager()


@router.websocket("/bots")
async def websocket_endpoint(websocket: WebSocket, user: User = Depends(get_current_user)):
    await manager.connect(str(user.id), websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Простейший echo / heartbeat
            await websocket.send_text(json.dumps({"msg": "heartbeat"}))
    except WebSocketDisconnect:
        manager.disconnect(str(user.id), websocket)
