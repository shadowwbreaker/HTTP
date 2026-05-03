const service = require("../services/ai/multiReferenceService")

async function analyzeMulti(req, res, next) {

  try {

    const { references } = req.body

    const result = await service.analyzeMultiple(references)

    res.json(result)

  } catch (err) {
    next(err)
  }

}

module.exports = {
  analyzeMulti
}