const { Worker } = require("bullmq")
const connection = require("../config/redis")

function createWorker(name, processor) {

  const worker = new Worker(
    "jobs",
    async job => {
      return processor(job)
    },
    {
      connection,
      concurrency: parseInt(process.env.WORKER_CONCURRENCY || "5")
    }
  )

  worker.on("completed", job => {
    console.log(`[${name}] completed`, job.id)
  })

  worker.on("failed", (job, err) => {
    console.error(`[${name}] failed`, job.id, err.message)
  })

  worker.on("error", err => {
    console.error(`[${name}] worker error`, err)
  })

  return worker

}

module.exports = {
  createWorker
}