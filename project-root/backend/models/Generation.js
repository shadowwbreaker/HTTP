const { getDB } = require("../../config/db");

async function createTable(){

const db = getDB();

await db.query(`
CREATE TABLE IF NOT EXISTS generations (

id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

user_id UUID NOT NULL,
project_id UUID,

prompt TEXT NOT NULL,

status TEXT DEFAULT 'pending',

created_at TIMESTAMP DEFAULT NOW(),

FOREIGN KEY(user_id) REFERENCES users(id),
FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
)
`);

await db.query(`
CREATE INDEX IF NOT EXISTS idx_generations_user
ON generations(user_id)
`);

}

async function create({userId,projectId,prompt}){

const db = getDB();

const result = await db.query(
`
INSERT INTO generations(user_id,project_id,prompt)
VALUES($1,$2,$3)
RETURNING *
`,
[userId,projectId,prompt]
);

return result.rows[0];

}

module.exports = {
createTable,
create
};