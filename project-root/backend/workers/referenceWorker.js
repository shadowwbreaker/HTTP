const { Worker } = require("bullmq");
const IORedis = require("ioredis");

const pool = require("../core/database");

const referenceAnalyzer = require("../services/reference/referenceAnalyzer");

const redis = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false
});

const worker = new Worker(
    "reference-queue",
    async job => {

        const { referenceId, imagePath } = job.data;

        try {

            await job.updateProgress(20);

            const analysis = await referenceAnalyzer.analyze(imagePath);

            await job.updateProgress(70);

            await pool.query(
                `
                UPDATE references
                SET analysis=$1,
                    processed_at=NOW()
                WHERE id=$2
                `,
                [
                    JSON.stringify(analysis),
                    referenceId
                ]
            );

            await job.updateProgress(100);

            return {
                success: true
            };

        } catch (error) {

            console.error("Reference analysis failed:", error);
            throw error;

        }

    },
    {
        connection: redis,
        concurrency: 4
    }
);

worker.on("completed", job => {
    console.log(`[WORKER] reference processed ${job.id}`);
});

worker.on("failed", (job, err) => {
    console.error(`[WORKER] reference failed ${job.id}`, err);
});

module.exports = worker;