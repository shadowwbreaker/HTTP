const { Queue, Worker } = require("bullmq");
const connection = require("../config/redis");
const logger = require("../core/logger");
const metrics = require("../monitoring/metrics");
const { QueueEvents } = require("bullmq");

/**
 * Unified Queue Factory
 * Provides single queue instance with comprehensive configuration
 */
class QueueFactory {
  constructor() {
    this.queues = new Map();
    this.workers = new Map();
    this.queueEvents = new Map();
    this.metrics = metrics;
  }

  /**
   * Get or create a queue instance
   * @param {string} queueName - Name of the queue
   * @param {Object} options - Queue configuration options
   * @returns {Queue} - BullMQ Queue instance
   */
  getQueue(queueName = "generation", options = {}) {
    if (this.queues.has(queueName)) {
      return this.queues.get(queueName);
    }

    // Default configuration for generation queue
    const defaultOptions = {
      connection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000 // 2s, 4s, 8s
        },
        removeOnComplete: {
          age: 3600, // Keep completed jobs for 1 hour
          count: 1000 // Keep last 1000 completed jobs
        },
        removeOnFail: {
          age: 86400 // Keep failed jobs for 24 hours for analysis
        },
        jobId: '{{id}}',
        priority: 'normal',
        timeout: 30000 // 30 seconds timeout
      },
      settings: {
        lockDuration: 30000, // 30 seconds lock
        stalledInterval: 5000, // Check for stalled jobs every 5 seconds
        maxStalledCount: 1, // Max stalled count before considering job as failed
        guardInterval: 1000, // Minimum time between checks
        retryProcessDelay: 5000, // Delay before retrying processing
        drainDelay: 100 // Delay between draining attempts
      }
    };

    const queueOptions = { ...defaultOptions, ...options };
    const queue = new Queue(queueName, queueOptions);

    // Add comprehensive event listeners
    this._setupQueueEvents(queue, queueName);

    this.queues.set(queueName, queue);
    logger.info(`✅ Queue "${queueName}" initialized`);

    return queue;
  }

  /**
   * Setup queue event listeners for monitoring
   */
  _setupQueueEvents(queue, queueName) {
    queue.on('error', (error) => {
      logger.error(`Queue "${queueName}" error: ${error.message}`);
      this.metrics.errors.inc({ type: 'queue', source: queueName, severity: 'high' });
    });

    queue.on('waiting', (jobId) => {
      logger.debug(`Job ${jobId} waiting in queue "${queueName}"`);
      this.metrics.queueJobs.inc({ queue: queueName, status: 'waiting' });
    });

    queue.on('active', (job, prev) => {
      logger.info(`Job ${job.id} is now active in queue "${queueName}"`);
      this.metrics.queueJobs.inc({ queue: queueName, status: 'active' });
    });

    queue.on('completed', (job, result) => {
      logger.info(`Job ${job.id} completed in queue "${queueName}"`);
      this.metrics.queueJobs.inc({ queue: queueName, status: 'completed' });
      this.metrics.jobDuration.observe(
        { queue: queueName, status: 'completed' },
        job.processedOn - job.timestamp
      );
    });

    queue.on('failed', (job, error) => {
      logger.error(`Job ${job.id} failed in queue "${queueName}": ${error.message}`);
      this.metrics.queueJobs.inc({ queue: queueName, status: 'failed' });
      this.metrics.errors.inc({ type: 'job', source: queueName, severity: 'high' });
    });

    queue.on('stalled', (jobId) => {
      logger.warn(`Job ${jobId} stalled in queue "${queueName}"`);
      this.metrics.queueJobs.inc({ queue: queueName, status: 'stalled' });
    });

    queue.on('progress', (job, progress) => {
      logger.debug(`Job ${job.id} progress: ${progress}%`);
    });

    queue.on('paused', () => {
      logger.warn(`Queue "${queueName}" paused`);
    });

    queue.on('resumed', () => {
      logger.info(`Queue "${queueName}" resumed`);
    });
  }

  /**
   * Create a worker for the specified queue
   * @param {string} queueName - Name of the queue to work on
   * @param {Function} processor - Job processor function
   * @param {Object} options - Worker configuration options
   * @returns {Worker} - BullMQ Worker instance
   */
  createWorker(queueName = "generation", processor, options = {}) {
    if (this.workers.has(queueName)) {
      return this.workers.get(queueName);
    }

    // Default worker configuration
    const defaultOptions = {
      connection,
      concurrency: parseInt(process.env.WORKER_CONCURRENCY || "10"),
      autorun: true,
      lockDuration: 30000,
      lockRenewTime: 15000,
      stalledInterval: 5000,
      maxStalledCount: 1,
      metrics: {
        maxDataPoints: 1000
      }
    };

    const workerOptions = { ...defaultOptions, ...options };
    const worker = new Worker(
      queueName,
      async job => {
        try {
          // Add metrics for job processing
          const startTime = Date.now();
          const result = await processor(job);
          const duration = Date.now() - startTime;

          this.metrics.jobDuration.observe(
            { queue: queueName, status: 'completed' },
            duration / 1000
          );

          return result;
        } catch (error) {
          logger.error(`Worker error processing job ${job.id}: ${error.message}`);
          this.metrics.errors.inc({ type: 'worker', source: queueName, severity: 'high' });
          throw error;
        }
      },
      workerOptions
    );

    // Add worker event listeners
    this._setupWorkerEvents(worker, queueName);

    this.workers.set(queueName, worker);
    logger.info(`✅ Worker for queue "${queueName}" initialized with ${workerOptions.concurrency} concurrency`);

    return worker;
  }

  /**
   * Setup worker event listeners for monitoring
   */
  _setupWorkerEvents(worker, queueName) {
    worker.on('completed', (job, result) => {
      logger.info(`Worker completed job ${job.id} in queue "${queueName}"`);
    });

    worker.on('failed', (job, error) => {
      logger.error(`Worker failed job ${job.id} in queue "${queueName}": ${error.message}`);
    });

    worker.on('error', (error) => {
      logger.error(`Worker error in queue "${queueName}": ${error.message}`);
      this.metrics.errors.inc({ type: 'worker', source: queueName, severity: 'critical' });
    });

    worker.on('stalled', (jobId) => {
      logger.warn(`Worker stalled job ${jobId} in queue "${queueName}"`);
    });

    worker.on('progress', (job, progress) => {
      logger.debug(`Worker progress for job ${job.id}: ${progress}%`);
    });
  }

  /**
   * Setup queue events for monitoring
   * @param {string} queueName - Name of the queue to monitor
   */
  setupQueueEvents(queueName = "generation") {
    if (this.queueEvents.has(queueName)) {
      return this.queueEvents.get(queueName);
    }

    const queue = this.getQueue(queueName);
    const queueEvents = new QueueEvents(queueName, { connection });

    queueEvents.on('waiting', (jobId) => {
      logger.debug(`Event: Job ${jobId} waiting in queue "${queueName}"`);
    });

    queueEvents.on('active', ({ jobId, prev }) => {
      logger.info(`Event: Job ${jobId} active in queue "${queueName}"`);
    });

    queueEvents.on('completed', ({ jobId, returnvalue }) => {
      logger.info(`Event: Job ${jobId} completed in queue "${queueName}"`);
    });

    queueEvents.on('failed', ({ jobId, failedReason }) => {
      logger.error(`Event: Job ${jobId} failed in queue "${queueName}": ${failedReason}`);
    });

    queueEvents.on('stalled', (jobId) => {
      logger.warn(`Event: Job ${jobId} stalled in queue "${queueName}"`);
    });

    this.queueEvents.set(queueName, queueEvents);
    logger.info(`✅ Queue events setup for "${queueName}"`);

    return queueEvents;
  }

  /**
   * Get the main generation queue (singleton)
   * @returns {Queue} - Generation queue instance
   */
  getGenerationQueue() {
    return this.getQueue("generation");
  }

  /**
   * Create generation worker (singleton)
   * @param {Function} processor - Job processor function
   * @returns {Worker} - Generation worker instance
   */
  createGenerationWorker(processor) {
    return this.createWorker("generation", processor);
  }

  /**
   * Add job to the generation queue
   * @param {string} jobName - Name of the job
   * @param {Object} data - Job data
   * @param {Object} options - Job options
   * @returns {Promise} - Job promise
   */
  async addGenerationJob(jobName, data, options = {}) {
    const queue = this.getGenerationQueue();

    const jobOptions = {
      jobId: options.jobId || `gen_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      priority: options.priority || 'normal',
      ...options
    };

    try {
      const job = await queue.add(jobName, data, jobOptions);
      logger.info(`✅ Job "${jobName}" added to generation queue: ${job.id}`);
      this.metrics.queueJobs.inc({ queue: "generation", status: 'added' });
      return job;
    } catch (error) {
      logger.error(`❌ Failed to add job to generation queue: ${error.message}`);
      this.metrics.errors.inc({ type: 'queue_add', source: 'generation', severity: 'high' });
      throw new Error(`Failed to add job to queue: ${error.message}`);
    }
  }

  /**
   * Get queue statistics
   * @param {string} queueName - Name of the queue
   * @returns {Promise<Object>} - Queue statistics
   */
  async getQueueStats(queueName = "generation") {
    const queue = this.getQueue(queueName);

    try {
      const counts = await queue.getJobCounts();
      const isPaused = await queue.isPaused();

      return {
        queueName,
        waiting: counts.waiting,
        active: counts.active,
        completed: counts.completed,
        failed: counts.failed,
        delayed: counts.delayed,
        paused: isPaused,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      logger.error(`Failed to get stats for queue "${queueName}": ${error.message}`);
      return {
        queueName,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Graceful shutdown
   */
  async shutdown() {
    logger.info("🔴 Shutting down queue factory...");

    // Close all workers
    for (const [queueName, worker] of this.workers) {
      try {
        await worker.close();
        logger.info(`Worker for queue "${queueName}" closed`);
      } catch (error) {
        logger.error(`Error closing worker for queue "${queueName}": ${error.message}`);
      }
    }

    // Close all queue events
    for (const [queueName, queueEvents] of this.queueEvents) {
      try {
        await queueEvents.close();
        logger.info(`Queue events for "${queueName}" closed`);
      } catch (error) {
        logger.error(`Error closing queue events for "${queueName}": ${error.message}`);
      }
    }

    logger.info("✅ Queue factory shutdown complete");
  }
}

// Singleton instance
const queueFactory = new QueueFactory();

module.exports = queueFactory;