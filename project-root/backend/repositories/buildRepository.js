const db = require("../database/db");

async function getLatestBuild(projectId) {
  const result = await db.pool.query(
    `
    SELECT *
    FROM site_builds
    WHERE project_id=$1
    ORDER BY version DESC
    LIMIT 1
    `,
    [projectId]
  );

  if (result.rowCount === 0) return null;

  return result.rows[0];
}

module.exports = {
  getLatestBuild
};
