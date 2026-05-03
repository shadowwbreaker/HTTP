const { logError } = require("../core/logger");
const { errorsTotal } = require("../core/metrics");

function errorHandler(err, req, res, next) {

    const userId = req.user ? req.user.id : null;

    logError(err, {
        method: req.method,
        url: req.originalUrl,
        userId,
        ip: req.ip
    });

    errorsTotal.inc({
        type: err.name || "unknown"
    });

    const statusCode =
        err.statusCode ||
        err.status ||
        500;

    const safeMessage =
        statusCode === 500
            ? "Internal server error"
            : err.message;

    res.status(statusCode).json({
        error: safeMessage
    });

}

module.exports = errorHandler;