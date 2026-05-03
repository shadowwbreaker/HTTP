const { Worker } = require("bullmq");
const IORedis = require("ioredis");

const pool = require("../core/database");

const figmaProcessor = require("../services/figma/figmaProcessor");

const redis = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false
});

const worker = new Worker(
    "figma-queue",
    async job => {

        const { projectId, figmaFileUrl } = job.data;

        try {

            await job.updateProgress(20);

            const layout = await figmaProcessor.process(figmaFileUrl);

            await job.updateProgress(70);

            await pool.query(
                `
                UPDATE projects
                SET figma_layout=$1
                WHERE id=$2
                `,
                [
                    JSON.stringify(layout),
                    projectId
                ]
            );

            await job.updateProgress(100);

            return {
                success: true
            };

        } catch (error) {

            console.error("Figma processing failed:", error);

            throw error;
        }

    },
    {
        connection: redis,
        concurrency: 3
    }
);

worker.on("completed", job => {
    console.log(`[WORKER] figma processed ${job.id}`);
});

worker.on("failed", (job, err) => {
    console.error(`[WORKER] figma failed ${job.id}`, err);
});

module.exports = worker;