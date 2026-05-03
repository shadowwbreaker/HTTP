const service = require("../services/ai/referenceAnalysisService")

async function analyze(req, res, next) {

  try {

    const { type, value } = req.body

    const result = await service.analyzeReference({
      type,
      value
    })

    res.json(result)

  } catch (err) {
    next(err)
  }

}

module.exports = {
  analyze
}