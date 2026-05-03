const { getDB } = require("../../config/db");

async function createTable(){

const db = getDB();

await db.query(`
CREATE TABLE IF NOT EXISTS projects (

id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

user_id UUID NOT NULL,

name TEXT NOT NULL,
description TEXT,

created_at TIMESTAMP DEFAULT NOW(),
updated_at TIMESTAMP DEFAULT NOW(),

FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
)
`);

await db.query(`
CREATE INDEX IF NOT EXISTS idx_projects_user
ON projects(user_id)
`);

}

async function create({ userId,name,description }){

const db = getDB();

const result = await db.query(
`
INSERT INTO projects(user_id,name,description)
VALUES($1,$2,$3)
RETURNING *
`,
[userId,name,description]
);

return result.rows[0];

}

async function findByUser(userId){

const db = getDB();

const result = await db.query(
`
SELECT * FROM projects
WHERE user_id=$1
ORDER BY created_at DESC
`,
[userId]
);

return result.rows;

}

module.exports = {
createTable,
create,
findByUser
};