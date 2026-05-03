async function aiWorker(job) {

  if (job.name !== "ai") return

  const { task } = job.data

  console.log("AI task:", task)

  // await aiService.run(task)

  return { success: true }

}

module.exports = aiWorker