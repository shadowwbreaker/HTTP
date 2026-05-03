const { getHealth } = require("./health")

async function runSystemCheck() {

  console.log("Running system check...")

  const health = await getHealth()

  console.log("Health:", health)

  if (health.status !== "ok") {
    throw new Error("SYSTEM_NOT_READY")
  }

  console.log("System ready for production")

}

module.exports = {
  runSystemCheck
}