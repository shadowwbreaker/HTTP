const { httpRequestDuration } = require("../monitoring/metrics")

function metricsMiddleware(req, res, next) {

  const end = httpRequestDuration.startTimer()

  res.on("finish", () => {
    end({
      method: req.method,
      route: req.route?.path || req.path,
      status: res.statusCode
    })
  })

  next()
}

module.exports = metricsMiddleware