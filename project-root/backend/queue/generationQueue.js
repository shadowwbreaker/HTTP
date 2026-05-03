const { Queue } = require("bullmq");

const connection = require("../core/queueRedis");

const config = require("../config/queueConfig");

const generationQueue = new Queue(

  "site-generation",

  {
    connection,
    defaultJobOptions: config.defaultJobOptions
  }

);

module.exports = generationQueue;