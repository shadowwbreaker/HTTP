// backend/controllers/referenceFusionController.js

const {
  buildDesignFromReferences
} = require("../services/referenceFusionEngine");

async function generateDesignFromReferences(req, res) {

  try {

    const { projectId } = req.body;

    const design = await buildDesignFromReferences(projectId);

    res.json({
      design
    });

  } catch (e) {

    console.error(e);

    res.status(500).json({
      error: "reference fusion failed"
    });

  }

}

module.exports = {
  generateDesignFromReferences
};