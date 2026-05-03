const { QueueEvents } = require("bullmq")
const connection = require("../config/redis")

const { queueJobs } = require("../monitoring/metrics")

const events = new QueueEvents("jobs", { connection })

events.on("completed", ({ jobId, name }) => {
  queueJobs.inc({ type: name, status: "completed" })
})

events.on("failed", ({ jobId, name }) => {
  queueJobs.inc({ type: name, status: "failed" })
})

module.exports = events