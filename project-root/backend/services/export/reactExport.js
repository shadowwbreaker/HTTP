const fs = require("fs")
const path = require("path")

function generateComponent(html) {

  return `
import React from "react"

export default function App() {
  return (
    <div dangerouslySetInnerHTML={{__html: \`${html}\`}} />
  )
}
`
}

async function exportReact(buildPath, exportPath) {

  const html = fs.readFileSync(
    path.join(buildPath, "index.html"),
    "utf-8"
  )

  fs.mkdirSync(path.join(exportPath, "src"), { recursive: true })

  fs.writeFileSync(
    path.join(exportPath, "src/App.js"),
    generateComponent(html)
  )

  fs.writeFileSync(
    path.join(exportPath, "package.json"),
    JSON.stringify({
      name: "ai-site",
      version: "1.0.0",
      dependencies: {
        react: "^18.0.0",
        "react-dom": "^18.0.0"
      }
    }, null, 2)
  )

  return exportPath

}

module.exports = {
  export: exportReact
}