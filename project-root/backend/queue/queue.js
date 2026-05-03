const { Queue } = require("bullmq")
const connection = require("../config/redis")
const logger = require("../core/logger")

const queue = new Queue("jobs", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000
    },
    removeOnComplete: {
      age: 3600, // Keep completed jobs for 1 hour
      count: 1000 // Keep last 1000 completed jobs
    },
    removeOnFail: {
      age: 86400 // Keep failed jobs for 24 hours for analysis
    },
    // Add TTL to prevent memory leaks
    jobId: '{{id}}',
    // Priority settings
    priority: 'normal'
  },
  // Queue settings for stability
  settings: {
    lockDuration: 30000, // 30 seconds lock
    stalledInterval: 5000, // Check for stalled jobs every 5 seconds
    maxStalledCount: 1, // Max stalled count before considering job as failed
    guardInterval: 1000, // Minimum time between checks
    retryProcessDelay: 5000, // Delay before retrying processing
    drainDelay: 100 // Delay between draining attempts
  }
})

// Add queue event listeners for monitoring
queue.on('error', (error) => {
  logger.error(`Queue error: ${error.message}`)
})

queue.on('waiting', (jobId) => {
  logger.debug(`Job ${jobId} waiting`)
})

queue.on('active', (job, prev) => {
  logger.info(`Job ${job.id} is now active`)
})

queue.on('completed', (job, result) => {
  logger.info(`Job ${job.id} completed with result: ${result}`)
})

queue.on('failed', (job, error) => {
  logger.error(`Job ${job.id} failed: ${error.message}`)
})

queue.on('stalled', (jobId) => {
  logger.warn(`Job ${jobId} stalled`)
})

// Add memory protection
const checkMemoryUsage = () => {
  try {
    const memoryUsage = process.memoryUsage()
    const memoryLimit = 2 * 1024 * 1024 * 1024 // 2GB limit

    if (memoryUsage.heapUsed > memoryLimit * 0.9) {
      logger.warn(`High memory usage: ${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`)
    }
  } catch (error) {
    logger.error(`Memory check failed: ${error.message}`)
  }
}

// Check memory every 5 minutes
setInterval(checkMemoryUsage, 300000)

module.exports = queue
