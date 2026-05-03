const fs = require("fs")
const path = require("path")
const archiver = require("archiver")

function createZip(sourcePath) {

  return new Promise((resolve, reject) => {

    const zipPath = `${sourcePath}.zip`

    const output = fs.createWriteStream(zipPath)

    const archive = archiver("zip", {
      zlib: { level: 9 }
    })

    output.on("close", () => resolve(zipPath))

    archive.on("error", err => reject(err))

    archive.pipe(output)

    archive.directory(sourcePath, false)

    archive.finalize()

  })

}

module.exports = {
  createZip
}