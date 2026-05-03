const schema = require("../../schemas/referenceAnalysisSchema")

const imageAnalyzer = require("./referenceAnalyzers/imageAnalyzer")
const urlAnalyzer = require("./referenceAnalyzers/urlAnalyzer")
const figmaAnalyzer = require("./referenceAnalyzers/figmaAnalyzer")
const wireframeAnalyzer = require("./referenceAnalyzers/wireframeAnalyzer")

function validate(data) {

  const parsed = schema.safeParse(data)

  if (!parsed.success) {
    throw new Error("INVALID_AI_RESPONSE")
  }

  return parsed.data

}

async function analyzeReference(input) {

  let result

  if (input.type === "image") {
    result = await imageAnalyzer.analyzeImage(input.value)
  }

  if (input.type === "url") {
    result = await urlAnalyzer.analyzeUrl(input.value)
  }

  if (input.type === "figma") {
    result = await figmaAnalyzer.analyzeFigma(input.value)
  }

  if (input.type === "wireframe") {
    result = await wireframeAnalyzer.analyzeWireframe(input.value)
  }

  return validate(result)

}

module.exports = {
  analyzeReference
}