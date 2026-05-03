const { pool } = require("../database/db");

async function getProjectLayout(projectId) {

  const result = await pool.query(
    `
    SELECT layout_json
    FROM projects
    WHERE id = $1
    `,
    [projectId]
  );

  if (result.rowCount === 0) {
    throw new Error("PROJECT_NOT_FOUND");
  }

  return result.rows[0].layout_json;

}

async function getProjectComponents(projectId) {

  const result = await pool.query(
    `
    SELECT component_json
    FROM components
    WHERE project_id = $1
    ORDER BY position ASC
    `,
    [projectId]
  );

  return result.rows.map(c => c.component_json);

}

async function getProjectAssets(projectId) {

  const result = await pool.query(
    `
    SELECT asset_url
    FROM assets
    WHERE project_id = $1
    `,
    [projectId]
  );

  return result.rows.map(a => a.asset_url);

}

module.exports = {
  getProjectLayout,
  getProjectComponents,
  getProjectAssets
};