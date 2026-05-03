const logger = require("./logger")
const { errors } = require("./metrics")

function trackError(type, err) {

  errors.inc({ type })

  logger.error({
    type,
    message: err.message,
    stack: err.stack
  })

}

module.exports = {
  trackError
}