const redis = require("../config/redis")
const pool = require("../db")

async function shutdown(server) {

  console.log("Shutting down...")

  server.close(() => {
    console.log("HTTP server closed")
  })

  await redis.quit()
  await pool.end()

  setTimeout(() => {
    process.exit(0)
  }, 3000)

}

function setupShutdown(server) {

  process.on("SIGINT", () => shutdown(server))
  process.on("SIGTERM", () => shutdown(server))

}

module.exports = {
  setupShutdown
}