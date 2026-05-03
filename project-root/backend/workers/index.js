require("../queue/queueScheduler")
require("../queue/queueEvents")

const { createWorker } = require("./workerFactory")

const buildWorker = require("./jobHandlers/buildWorker")
const aiWorker = require("./jobHandlers/aiWorker")

const workers = []

function startWorkers() {

  const count = parseInt(process.env.WORKER_COUNT || "2")

  for (let i = 0; i < count; i++) {

    workers.push(createWorker(`build-${i}`, buildWorker))
    workers.push(createWorker(`ai-${i}`, aiWorker))

  }

  console.log(`Started ${workers.length} workers`)
}

startWorkers()