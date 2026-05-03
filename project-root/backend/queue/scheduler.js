const { QueueScheduler } = require("bullmq");

const connection = require("../core/queueRedis");

const scheduler = new QueueScheduler(

  "site-generation",

  { connection }

);

module.exports = scheduler;