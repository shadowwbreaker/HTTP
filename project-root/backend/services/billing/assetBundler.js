const fs = require("fs")
const path = require("path")

async function bundleAssets(assets, sitePath) {

  const assetsDir = path.join(sitePath, "assets")
  const imageDir = path.join(assetsDir, "images")

  fs.mkdirSync(imageDir, { recursive: true })

  const bundled = []

  for (const asset of assets) {

    if (!fs.existsSync(asset)) continue

    const fileName = path.basename(asset)

    const target = path.join(
      imageDir,
      fileName
    )

    fs.copyFileSync(asset, target)

    bundled.push(`/assets/images/${fileName}`)

  }

  return bundled

}

module.exports = {
  bundleAssets
}