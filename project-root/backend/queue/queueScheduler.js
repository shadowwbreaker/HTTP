const { QueueScheduler } = require("bullmq")
const connection = require("../config/redis")

const scheduler = new QueueScheduler("jobs", {
  connection
})

module.exports = scheduler