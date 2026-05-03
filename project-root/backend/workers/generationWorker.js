const { Worker } = require("bullmq");
const connection = require("../core/queueRedis");
const { executeFullPipeline } = require("../services/pipelineOrchestrator");
const deadLetterQueue = require("../queue/deadLetterQueue");
const logger = require("../core/logger");
const metrics = require("../monitoring/metrics");

const MAX_RETRIES = 3;
const RETRY_BACKOFF = 2000; // 2 seconds initial delay

const worker = new Worker(
  "site-generation",
  async job => {
    const { generationId, userId, prompt, idempotencyKey } = job.data;
    const attempt = job.attemptsMade;

    const startTime = Date.now();
    metrics.queueJobs.inc({ queue: 'site-generation', type: 'generation', status: 'started' });

    try {
      logger.info(`Starting generation worker for job ${generationId} (attempt ${attempt} of ${MAX_RETRIES})`);

      // Check if this is a retry - if so, resume from failed step instead of starting over
      const isRetry = attempt > 1;
      if (isRetry) {
        logger.info(`Retry attempt ${attempt} for generation ${generationId} - resuming from failed step`);
      }

      // Execute the full atomic pipeline with storage and billing
      // The pipeline orchestrator handles retry logic internally
      const result = await executeFullPipeline(generationId, userId, {
        prompt,
        idempotencyKey,
        isRetry,
        attemptNumber: attempt
      });

      const duration = Date.now() - startTime;
      metrics.queueJobs.inc({ queue: 'site-generation', type: 'generation', status: 'completed' });
      metrics.queueProcessingTime.observe({ queue: 'site-generation', type: 'generation' }, duration / 1000);

      logger.info(`Generation ${generationId} completed successfully in ${duration}ms`);
      return result;

    } catch (err) {
      const duration = Date.now() - startTime;
      metrics.queueJobs.inc({ queue: 'site-generation', type: 'generation', status: 'failed' });
      metrics.queueProcessingTime.observe({ queue: 'site-generation', type: 'generation' }, duration / 1000);
      metrics.errors.inc({ type: 'worker', source: 'generation', severity: 'high' });

      logger.error(`Generation worker failed for job ${generationId} (attempt ${attempt}): ${err.message}`);

      // Check if we've exceeded max retries - send to DLQ
      if (attempt >= MAX_RETRIES) {
        logger.error(`Max retries (${MAX_RETRIES}) exceeded for generation ${generationId} - sending to DLQ`);

        try {
          await deadLetterQueue.add('failed-generation', {
            generationId,
            userId,
            prompt,
            idempotencyKey,
            error: err.message,
            stack: err.stack,
            timestamp: new Date().toISOString()
          });

          metrics.dlqJobs.inc({ queue: 'site-generation', reason: 'max_retries_exceeded' });
          logger.info(`Job ${generationId} sent to dead letter queue`);
        } catch (dlqError) {
          logger.error(`Failed to send job ${generationId} to DLQ: ${dlqError.message}`);
        }
      }

      // The orchestrator already handles rollback, so we just need to log and rethrow
      throw err;
    }
  },
  {
    connection,
    concurrency: 10,
    limiter: {
      max: 100, // Max 100 jobs per second
      duration: 1000
    },
    settings: {
      backoffStrategies: {
        exponential: (attemptsMade) => {
          return RETRY_BACKOFF * Math.pow(2, attemptsMade - 1);
        }
      },
      lockDuration: 30000, // 30 seconds lock
      stalledInterval: 5000, // Check for stalled jobs every 5 seconds
      maxStalledCount: 1 // Max stalled count before considering job as failed
    }
  }
);

module.exports = worker;
