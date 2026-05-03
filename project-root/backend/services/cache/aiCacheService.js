const crypto = require("crypto");
const IORedis = require("ioredis");
const pool = require("../../core/database");

const redis = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false
});

const REDIS_TTL_SECONDS = 60 * 60 * 24 * 7;

function generateHash(payload) {
    const normalized = JSON.stringify(payload);
    return crypto
        .createHash("sha256")
        .update(normalized)
        .digest("hex");
}

async function getRedisCache(hash) {

    const key = `ai_cache:${hash}`;

    const cached = await redis.get(key);

    if (!cached) {
        return null;
    }

    try {
        return JSON.parse(cached);
    } catch {
        return null;
    }
}

async function setRedisCache(hash, data) {

    const key = `ai_cache:${hash}`;

    await redis.set(
        key,
        JSON.stringify(data),
        "EX",
        REDIS_TTL_SECONDS
    );
}

async function getDatabaseCache(hash) {

    const result = await pool.query(
        `
        SELECT response
        FROM ai_cache
        WHERE request_hash = $1
        LIMIT 1
        `,
        [hash]
    );

    if (result.rows.length === 0) {
        return null;
    }

    try {
        return JSON.parse(result.rows[0].response);
    } catch {
        return null;
    }
}

async function setDatabaseCache(hash, type, payload, response) {

    await pool.query(
        `
        INSERT INTO ai_cache
        (
            request_hash,
            cache_type,
            request_payload,
            response,
            created_at
        )
        VALUES ($1,$2,$3,$4,NOW())
        ON CONFLICT (request_hash)
        DO NOTHING
        `,
        [
            hash,
            type,
            JSON.stringify(payload),
            JSON.stringify(response)
        ]
    );
}

async function getCachedResult(payload) {

    const hash = generateHash(payload);

    const redisCache = await getRedisCache(hash);

    if (redisCache) {
        return {
            hit: true,
            source: "redis",
            hash,
            data: redisCache
        };
    }

    const dbCache = await getDatabaseCache(hash);

    if (dbCache) {

        await setRedisCache(hash, dbCache);

        return {
            hit: true,
            source: "database",
            hash,
            data: dbCache
        };
    }

    return {
        hit: false,
        hash
    };
}

async function storeCacheResult(hash, type, payload, response) {

    await setRedisCache(hash, response);

    await setDatabaseCache(
        hash,
        type,
        payload,
        response
    );
}

async function executeWithCache(type, payload, executor) {

    const cacheLookup = await getCachedResult(payload);

    if (cacheLookup.hit) {
        return cacheLookup.data;
    }

    const result = await executor(payload);

    await storeCacheResult(
        cacheLookup.hash,
        type,
        payload,
        result
    );

    return result;
}

module.exports = {
    generateHash,
    getCachedResult,
    storeCacheResult,
    executeWithCache
};