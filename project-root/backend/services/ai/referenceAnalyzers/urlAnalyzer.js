const axios = require("axios")
const aiClient = require("../aiClient")

async function analyzeUrl(url) {

  const response = await axios.get(url)

  const html = response.data.slice(0, 20000)

  const input = `
Analyze website HTML:

${html}
`

  return aiClient.analyzeWithVision(input)

}

module.exports = {
  analyzeUrl
}