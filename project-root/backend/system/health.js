const redis = require("../config/redis")
const pool = require("../db")

async function checkRedis() {
  await redis.ping()
  return true
}

async function checkDB() {
  await pool.query("SELECT 1")
  return true
}

async function checkQueue() {
  return true // BullMQ работает через Redis
}

async function getHealth() {

  const checks = {
    redis: false,
    db: false,
    queue: false
  }

  try {
    await checkRedis()
    checks.redis = true
  } catch {}

  try {
    await checkDB()
    checks.db = true
  } catch {}

  try {
    await checkQueue()
    checks.queue = true
  } catch {}

  const status = Object.values(checks).every(v => v)

  return {
    status: status ? "ok" : "degraded",
    checks
  }

}

module.exports = {
  getHealth
}