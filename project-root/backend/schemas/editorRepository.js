const pool = require("../db")

async function saveState(projectId, state) {

  await pool.query(
    `
    INSERT INTO editor_states (project_id, state)
    VALUES ($1, $2)
    ON CONFLICT (project_id)
    DO UPDATE SET state=$2, updated_at=NOW()
    `,
    [projectId, state]
  )

}

async function getState(projectId) {

  const res = await pool.query(
    `SELECT state FROM editor_states WHERE project_id=$1`,
    [projectId]
  )

  if (res.rowCount === 0) return null

  return res.rows[0].state

}

module.exports = {
  saveState,
  getState
}