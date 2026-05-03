const referenceService = require("./referenceAnalysisService")

const styleMerger = require("./styleMerger")
const fallback = require("./styleMergerFallback")

const schema = require("../../schemas/designProfileSchema")

async function analyzeMultiple(references) {

  // 1. Параллельный анализ
  const analyses = await Promise.all(
    references.map(ref =>
      referenceService.analyzeReference(ref)
    )
  )

  let merged

  try {

    // 2. AI merge
    merged = await styleMerger.mergeStyles(analyses)

  } catch (err) {

    console.error("AI merge failed, fallback used")

    merged = fallback.fallbackMerge(analyses)

  }

  // 3. Валидация
  const parsed = schema.safeParse(merged)

  if (!parsed.success) {
    throw new Error("INVALID_MERGED_PROFILE")
  }

  return parsed.data

}

module.exports = {
  analyzeMultiple
}