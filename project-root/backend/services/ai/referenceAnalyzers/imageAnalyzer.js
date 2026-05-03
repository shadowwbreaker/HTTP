const fs = require("fs")

const aiClient = require("../aiClient")

async function analyzeImage(imagePath) {

  const imageBase64 = fs.readFileSync(imagePath, "base64")

  const input = [
    {
      type: "input_text",
      text: "Analyze this UI design image"
    },
    {
      type: "input_image",
      image_base64: imageBase64
    }
  ]

  return aiClient.analyzeWithVision(input)

}

module.exports = {
  analyzeImage
}