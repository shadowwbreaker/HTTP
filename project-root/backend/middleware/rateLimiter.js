const rateLimit = require("express-rate-limit");
const RedisStore = require("rate-limit-redis");
const IORedis = require("ioredis");
const pool = require("../core/database");
const { generationQueue } = require("../queue/queue");

const redis = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false
});

const API_WINDOW_MS = 60 * 1000;
const API_MAX_REQUESTS = 5;

const GENERATION_COOLDOWN_SECONDS = 60;

const MAX_QUEUE_SIZE = 500;

const ipRateLimiter = rateLimit({
    windowMs: API_WINDOW_MS,
    max: API_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (...args) => redis.call(...args)
    }),
    keyGenerator: req => {
        return req.ip;
    },
    handler: (req, res) => {
        return res.status(429).json({
            error: "Too many requests",
            message: "API rate limit exceeded"
        });
    }
});

const userRateLimiter = rateLimit({
    windowMs: API_WINDOW_MS,
    max: API_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (...args) => redis.call(...args)
    }),
    keyGenerator: req => {
        if (!req.user) {
            return req.ip;
        }
        return `user:${req.user.id}`;
    },
    handler: (req, res) => {
        return res.status(429).json({
            error: "Too many user requests",
            message: "User rate limit exceeded"
        });
    }
});

async function generationCooldownMiddleware(req, res, next) {

    try {

        if (!req.user) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }

        const userId = req.user.id;

        const key = `generation_cooldown:${userId}`;

        const cooldown = await redis.get(key);

        if (cooldown) {

            return res.status(429).json({
                error: "Generation cooldown",
                message: "Please wait before generating again"
            });

        }

        await redis.set(
            key,
            "1",
            "EX",
            GENERATION_COOLDOWN_SECONDS
        );

        next();

    } catch (error) {

        console.error("Cooldown middleware error:", error);

        return res.status(500).json({
            error: "Internal server error"
        });

    }
}

async function generationLimitMiddleware(req, res, next) {

    try {

        if (!req.user) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }

        const userId = req.user.id;

        const userResult = await pool.query(
            `
            SELECT plan, generations_used
            FROM users
            WHERE id = $1
            `,
            [userId]
        );

        if (userResult.rows.length === 0) {

            return res.status(404).json({
                error: "User not found"
            });

        }

        const user = userResult.rows[0];

        let generationLimit = 1;

        if (user.plan === "pro") {
            generationLimit = 50;
        }

        if (user.plan === "business") {
            generationLimit = 200;
        }

        if (user.generations_used >= generationLimit) {

            return res.status(403).json({
                error: "Generation limit reached",
                message: "Upgrade your plan to generate more sites"
            });

        }

        next();

    } catch (error) {

        console.error("Generation limit middleware error:", error);

        return res.status(500).json({
            error: "Internal server error"
        });

    }
}

async function queueProtectionMiddleware(req, res, next) {

    try {

        const waiting = await generationQueue.getWaitingCount();
        const active = await generationQueue.getActiveCount();

        const totalJobs = waiting + active;

        if (totalJobs >= MAX_QUEUE_SIZE) {

            return res.status(503).json({
                error: "Server busy",
                message: "Too many generation jobs in queue. Please try again later."
            });

        }

        next();

    } catch (error) {

        console.error("Queue protection error:", error);

        return res.status(500).json({
            error: "Internal server error"
        });

    }
}

module.exports = {
    ipRateLimiter,
    userRateLimiter,
    generationCooldownMiddleware,
    generationLimitMiddleware,
    queueProtectionMiddleware
};