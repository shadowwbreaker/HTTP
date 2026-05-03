// backend/controllers/designImprovementController.js

const { improveDesign } = require("../services/designImprovement/designImprovementEngine");

async function improveDesignAPI(req, res) {

  try {

    const { design } = req.body;

    const improved = improveDesign(design);

    res.json({
      design: improved
    });

  } catch (e) {

    console.error(e);

    res.status(500).json({
      error: "design improvement failed"
    });

  }

}

module.exports = {
  improveDesignAPI
};