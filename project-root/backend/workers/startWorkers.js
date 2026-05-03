const { Worker } = require("bullmq");
const { getRedis } = require("../core/redis");
const generationWorker = require("./generationWorker");
const logger = require("../core/logger");

async function startWorkers() {

    new Worker(
        "generation",
        generationWorker,
        { connection: getRedis() }
    );

    logger.info("Generation worker started");

}

module.exports = {
    startWorkers
};