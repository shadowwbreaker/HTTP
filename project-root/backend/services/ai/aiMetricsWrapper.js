const { aiRequests, aiDuration } = require("../../monitoring/metrics")

async function trackAI(type, fn) {

  aiRequests.inc({ type })

  const start = Date.now()

  const result = await fn()

  const duration = (Date.now() - start) / 1000

  aiDuration.observe({ type }, duration)

  return result
}

module.exports = {
  trackAI
}