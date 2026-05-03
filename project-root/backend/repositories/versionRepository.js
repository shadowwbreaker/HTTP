const pool = require("../db")

async function createVersion(projectId, state) {

  await pool.query(
    `
    INSERT INTO project_versions (project_id, state)
    VALUES ($1, $2)
    `,
    [projectId, state]
  )

}

async function getVersions(projectId) {

  const res = await pool.query(
    `
    SELECT id, created_at
    FROM project_versions
    WHERE project_id=$1
    ORDER BY created_at DESC
    `,
    [projectId]
  )

  return res.rows

}

module.exports = {
  createVersion,
  getVersions
}