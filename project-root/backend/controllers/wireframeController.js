// backend/controllers/wireframeController.js

const db = require("../models");
const { importWireframe } = require("../services/wireframeImportService");

async function uploadWireframe(req, res) {

  try {

    const { imageUrl, projectId } = req.body;

    const analysis = await importWireframe(imageUrl);

    const reference = await db.Reference.create({

      user_id: req.user.id,
      project_id: projectId,
      type: "wireframe",
      source_url: imageUrl,
      analysis_json: analysis

    });

    res.json({
      reference,
      analysis
    });

  } catch (e) {

    console.error(e);

    res.status(500).json({
      error: "wireframe import failed"
    });

  }

}

module.exports = {
  uploadWireframe
};