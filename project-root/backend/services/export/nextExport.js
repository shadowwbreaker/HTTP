const fs = require("fs")
const path = require("path")

function generatePage(html) {

  return `
export default function Home() {
  return (
    <div dangerouslySetInnerHTML={{__html: \`${html}\`}} />
  )
}
`
}

async function exportNext(buildPath, exportPath) {

  const html = fs.readFileSync(
    path.join(buildPath, "index.html"),
    "utf-8"
  )

  const pagesDir = path.join(exportPath, "pages")

  fs.mkdirSync(pagesDir, { recursive: true })

  fs.writeFileSync(
    path.join(pagesDir, "index.js"),
    generatePage(html)
  )

  fs.writeFileSync(
    path.join(exportPath, "package.json"),
    JSON.stringify({
      name: "ai-next-site",
      dependencies: {
        next: "latest",
        react: "latest",
        "react-dom": "latest"
      }
    }, null, 2)
  )

  return exportPath

}

module.exports = {
  export: exportNext
}