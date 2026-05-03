const { trackError } = require("../monitoring/errorTracker")

function errorMiddleware(err, req, res, next) {

  trackError("api", err)

  res.status(500).json({
    error: "Internal Server Error"
  })

}

module.exports = errorMiddleware