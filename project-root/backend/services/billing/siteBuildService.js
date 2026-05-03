const crypto = require("crypto")
const fs = require("fs")
const path = require("path")

const componentAssembler = require("./componentAssembler")
const assetBundler = require("./assetBundler")
const siteRenderer = require("./siteRenderer")

const buildRepository = require("../../repositories/buildRepository")

const BUILD_STORAGE = path.join(process.cwd(), "storage/sites")

function createBuildHash(data) {

  return crypto
    .createHash("sha256")
    .update(JSON.stringify(data))
    .digest("hex")

}

async function buildSite(projectId, layout, components, tokens, assets) {

  const hash = createBuildHash({
    layout,
    components,
    tokens
  })

  const cachedBuild = await buildRepository.getCachedBuild(
    projectId,
    hash
  )

  if (cachedBuild) {

    return {
      version: cachedBuild.version,
      path: cachedBuild.path,
      cached: true
    }

  }

  const version = await buildRepository.createVersion(projectId)

  const sitePath = path.join(
    BUILD_STORAGE,
    projectId,
    String(version)
  )

  fs.mkdirSync(sitePath, { recursive: true })

  const assembledComponents =
    componentAssembler.assemble(components, tokens)

  const bundledAssets =
    await assetBundler.bundleAssets(
      assets,
      sitePath
    )

  const html = siteRenderer.renderSite(
    layout,
    assembledComponents,
    tokens,
    bundledAssets
  )

  fs.writeFileSync(
    path.join(sitePath, "index.html"),
    html
  )

  fs.writeFileSync(
    path.join(sitePath, "manifest.json"),
    JSON.stringify({
      projectId,
      version,
      buildHash: hash,
      createdAt: new Date()
    })
  )

  await buildRepository.storeBuild(
    projectId,
    version,
    hash,
    sitePath
  )

  return {
    version,
    path: sitePath,
    cached: false
  }

}

module.exports = {
  buildSite
}