const IORedis = require("ioredis");
const logger = require("./logger");

class RedisManager {
  constructor() {
    this.connection = null;
    this.isConnected = false;
  }

  getConnection() {
    if (!this.connection) {
      this.connection = this.createConnection();
    }
    return this.connection;
  }

  createConnection() {
    const connection = new IORedis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      retryStrategy: (times) => {
        return Math.min(times * 100, 5000);
      },
      reconnectOnError: (err) => {
        const targetErrors = [
          'ECONNRESET',
          'ECONNREFUSED',
          'ETIMEDOUT',
          'NR_CLOSED',
          'READONLY'
        ];
        return targetErrors.some(targetError => err.message.includes(targetError));
      }
    });

    connection.on('connect', () => {
      this.isConnected = true;
      logger.info('Redis connected');
    });

    connection.on('error', (err) => {
      this.isConnected = false;
      logger.error(`Redis error: ${err.message}`);
    });

    connection.on('close', () => {
      this.isConnected = false;
      logger.warn('Redis connection closed');
    });

    connection.on('reconnecting', () => {
      logger.info('Redis reconnecting...');
    });

    return connection;
  }

  async closeConnection() {
    if (this.connection) {
      await this.connection.quit();
      this.connection = null;
      this.isConnected = false;
      logger.info('Redis connection closed');
    }
  }

  async healthCheck() {
    try {
      const pong = await this.getConnection().ping();
      return pong === 'PONG';
    } catch (error) {
      logger.error(`Redis health check failed: ${error.message}`);
      return false;
    }
  }
}

module.exports = new RedisManager();