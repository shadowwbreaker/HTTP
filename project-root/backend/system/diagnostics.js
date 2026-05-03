const os = require("os")

function getDiagnostics() {

  return {
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: os.loadavg(),
    platform: process.platform
  }

}

module.exports = {
  getDiagnostics
}