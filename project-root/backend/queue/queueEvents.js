const { QueueEvents } = require("bullmq")
const connection = require("../config/redis")

const events = new QueueEvents("jobs", { connection })

events.on("completed", ({ jobId }) => {
  console.log("Job completed:", jobId)
})

events.on("failed", ({ jobId, failedReason }) => {
  console.error("Job failed:", jobId, failedReason)
})

module.exports = events