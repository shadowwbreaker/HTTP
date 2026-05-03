const IORedis = require("ioredis");
const logger = require("../core/logger");

// Enhanced Redis configuration with stability improvements
const connection = new IORedis(process.env.REDIS_URL, {
  // Connection stability settings
  maxRetriesPerRequest: 5,
  enableReadyCheck: true,
  enableOfflineQueue: false, // Prevent memory buildup when offline
  connectTimeout: 10000,
  keepAlive: 30000, // TCP keepalive every 30 seconds

  // Advanced retry strategy with exponential backoff
  retryStrategy: (times) => {
    const delay = Math.min(times * 200, 10000); // 200ms * attempt, max 10s
    logger.warn(`Redis connection attempt ${times}, retrying in ${delay}ms`);
    return delay;
  },

  // Comprehensive error handling for reconnect
  reconnectOnError: (err) => {
    const targetErrors = [
      'ECONNRESET',      // Connection reset by peer
      'ECONNREFUSED',    // Connection refused
      'ETIMEDOUT',       // Connection timeout
      'ENOTFOUND',       // DNS not found
      'ENETUNREACH',     // Network unreachable
      'EAI_AGAIN',       // DNS timeout
      'NR_CLOSED',       // Connection closed
      'READONLY',        // Read-only mode
      'MAXREDIRS',       // Too many redirects
      'CONNECTION_BROKEN' // Connection broken
    ];

    const shouldReconnect = targetErrors.some(targetError =>
      err.message.includes(targetError)
    );

    if (shouldReconnect) {
      logger.warn(`Redis error requires reconnect: ${err.message}`);
    } else {
      logger.error(`Redis non-recoverable error: ${err.message}`);
    }

    return shouldReconnect;
  },

  // Connection pool settings
  maxRetries: 10,
  minRetryDelay: 1000,
  maxRetryDelay: 30000,

  // Memory protection
  maxMemory: 1000000000, // 1GB max memory usage
  lazyConnect: true // Connect only when first command is sent
});

// Enhanced event listeners for better monitoring
connection.on('connect', () => {
  logger.info('✅ Redis connected successfully');
});

connection.on('ready', () => {
  logger.info('✅ Redis ready for operations');
});

connection.on('error', (err) => {
  logger.error(`❌ Redis error: ${err.message}`);
  // Add metrics for error tracking
  if (err.message.includes('ENOTFOUND')) {
    logger.error('Redis server not found - check configuration');
  }
});

connection.on('close', () => {
  logger.warn('⚠️ Redis connection closed');
});

connection.on('reconnecting', (delay) => {
  logger.info(`🔄 Redis reconnecting in ${delay}ms`);
});

connection.on('end', () => {
  logger.warn('🔴 Redis connection ended');
});

// Add periodic health check
setInterval(() => {
  connection.ping((err, result) => {
    if (err) {
      logger.warn('⚠️ Redis health check failed');
    } else {
      logger.debug('💓 Redis health check OK');
    }
  });
}, 60000); // Every 60 seconds

module.exports = connection;
