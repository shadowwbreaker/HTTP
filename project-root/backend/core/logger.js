const winston = require("winston");
const path = require("path");
const fs = require("fs");

const logDirectory = path.join(process.cwd(), "logs");

if (!fs.existsSync(logDirectory)) {
    fs.mkdirSync(logDirectory, { recursive: true });
}

const logger = winston.createLogger({
    level: "info",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    transports: [
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        }),
        new winston.transports.File({
            filename: path.join(logDirectory, "error.log"),
            level: "error"
        }),
        new winston.transports.File({
            filename: path.join(logDirectory, "combined.log")
        })
    ]
});

function logApiRequest({ method, url, userId, ip }) {

    logger.info("API_REQUEST", {
        method,
        url,
        userId,
        ip,
        timestamp: new Date().toISOString()
    });

}

function logGenerationRequest({ userId, projectId }) {

    logger.info("AI_GENERATION_REQUEST", {
        userId,
        projectId,
        timestamp: new Date().toISOString()
    });

}

function logQueueJob({ queueName, jobId, status }) {

    logger.info("QUEUE_JOB", {
        queueName,
        jobId,
        status,
        timestamp: new Date().toISOString()
    });

}

function logError(error, context = {}) {

    logger.error("ERROR", {
        message: error.message,
        stack: error.stack,
        ...context,
        timestamp: new Date().toISOString()
    });

}

module.exports = {
    logger,
    logApiRequest,
    logGenerationRequest,
    logQueueJob,
    logError
};