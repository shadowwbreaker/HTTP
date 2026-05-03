const fs = require("fs")
const path = require("path")

async function exportHtml(buildPath, exportPath) {

  const files = fs.readdirSync(buildPath)

  for (const file of files) {

    const src = path.join(buildPath, file)
    const dest = path.join(exportPath, file)

    if (fs.lstatSync(src).isDirectory()) {

      fs.cpSync(src, dest, { recursive: true })

    } else {

      fs.copyFileSync(src, dest)

    }

  }

  return exportPath

}

module.exports = {
  export: exportHtml
}