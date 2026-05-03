const { getHealth } = require("./health")

async function isReady() {

  const health = await getHealth()

  return health.status === "ok"

}

module.exports = {
  isReady
}