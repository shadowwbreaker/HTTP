const path = require("path")
const fs = require("fs")

const buildRepository = require("../../repositories/buildRepository")

const htmlExporter = require("./htmlExporter")
const reactExporter = require("./reactExporter")
const nextExporter = require("./nextExporter")

const zipService = require("./zipService")

const EXPORT_DIR = path.join(process.cwd(), "storage/exports")

async function exportSite(projectId, type) {

  const latestBuild = await buildRepository.getLatestBuild(projectId)

  if (!latestBuild) {
    throw new Error("BUILD_NOT_FOUND")
  }

  const buildPath = latestBuild.path

  const exportPath = path.join(
    EXPORT_DIR,
    projectId,
    `${type}-${Date.now()}`
  )

  fs.mkdirSync(exportPath, { recursive: true })

  let outputPath

  if (type === "html") {
    outputPath = await htmlExporter.export(buildPath, exportPath)
  }

  if (type === "react") {
    outputPath = await reactExporter.export(buildPath, exportPath)
  }

  if (type === "next") {
    outputPath = await nextExporter.export(buildPath, exportPath)
  }

  const zipPath = await zipService.createZip(outputPath)

  return {
    zipPath
  }

}

module.exports = {
  exportSite
}