const aiClient = require("../aiClient")

async function analyzeWireframe(data) {

  const input = `
Analyze wireframe:

${JSON.stringify(data)}
`

  return aiClient.analyzeWithVision(input)

}

module.exports = {
  analyzeWireframe
}