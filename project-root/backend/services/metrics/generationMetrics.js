const { siteGenerations } = require("../../monitoring/metrics")

function trackGeneration() {
  siteGenerations.inc()
}

module.exports = {
  trackGeneration
}