// backend/controllers/similarityControllerAPI.js

const { buildDesign } = require("../services/similarityEngine");

async function generateWithSimilarity(req, res) {

  try {

    const { projectId, similarity } = req.body;

    const design = await buildDesign(projectId, similarity);

    res.json({
      design
    });

  } catch (e) {

    console.error(e);

    res.status(500).json({
      error: "similarity generation failed"
    });

  }

}

module.exports = {
  generateWithSimilarity
};