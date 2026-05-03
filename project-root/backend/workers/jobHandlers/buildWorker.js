async function buildWorker(job) {

  if (job.name !== "build") return

  const { projectId } = job.data

  console.log("Building project:", projectId)

  // здесь подключается build pipeline (Этап 33)
  // await buildService.build(projectId)

  return { success: true }

}

module.exports = buildWorker