const axios = require("axios")
const aiClient = require("../aiClient")

async function analyzeFigma(fileKey) {

  const url = `https://api.figma.com/v1/files/${fileKey}`

  const res = await axios.get(url, {
    headers: {
      "X-Figma-Token": process.env.FIGMA_API_KEY
    }
  })

  const figmaData = JSON.stringify(res.data).slice(0, 20000)

  return aiClient.analyzeWithVision(figmaData)

}

module.exports = {
  analyzeFigma
}