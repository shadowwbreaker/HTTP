const { Queue } = require("bullmq");

const connection = require("../core/queueRedis");

const deadLetterQueue = new Queue(
  "dead-letter",
  { connection }
);

module.exports = deadLetterQueue;