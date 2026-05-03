const queue = require("./queue")

async function addBuildJob(projectId) {

  await queue.add(
    "build",
    { projectId },
    {
      priority: 1,
      jobId: `build-${projectId}`
    }
  )

}

async function addAITask(task) {

  await queue.add(
    "ai",
    { task },
    {
      priority: 2
    }
  )

}

module.exports = {
  addBuildJob,
  addAITask
}