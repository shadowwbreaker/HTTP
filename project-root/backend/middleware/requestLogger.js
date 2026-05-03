const { logApiRequest } = require("../core/logger");
const {
    httpRequestsTotal,
    httpRequestDuration
} = require("../core/metrics");

function requestLogger(req, res, next) {

    const start = process.hrtime();

    const userId = req.user ? req.user.id : null;

    logApiRequest({
        method: req.method,
        url: req.originalUrl,
        userId,
        ip: req.ip
    });

    res.on("finish", () => {

        const diff = process.hrtime(start);

        const duration =
            diff[0] + diff[1] / 1e9;

        const route = req.route ? req.route.path : req.originalUrl;

        httpRequestsTotal.inc({
            method: req.method,
            route,
            status: res.statusCode
        });

        httpRequestDuration.observe(
            {
                method: req.method,
                route,
                status: res.statusCode
            },
            duration
        );

    });

    next();

}

module.exports = requestLogger;