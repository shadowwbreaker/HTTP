const { Pool } = require("pg");
const logger = require("../backend/core/logger");

let pool;

async function initDB() {

    pool = new Pool({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000
    });

    pool.on("error", (err) => {
        logger.error("Unexpected DB error", err);
    });

    await pool.query("SELECT 1");
}

function getDB() {
    if (!pool) {
        throw new Error("DB not initialized");
    }
    return pool;
}

module.exports = {
    initDB,
    getDB
};