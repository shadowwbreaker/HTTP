// backend/services/referenceLoader.js

const db = require("../models");

async function loadReferences(projectId) {

  const refs = await db.Reference.findAll({
    where: {
      project_id: projectId
    }
  });

  return refs.map(r => r.analysis_json);

}

module.exports = {
  loadReferences
};