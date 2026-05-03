const { getDB } = require("../../config/db");

async function createTable(){

const db = getDB();

await db.query(`
CREATE TABLE IF NOT EXISTS references (

id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

user_id UUID,

type TEXT NOT NULL,

source TEXT,

analysis JSONB,

created_at TIMESTAMP DEFAULT NOW(),

FOREIGN KEY(user_id) REFERENCES users(id)
)
`);

await db.query(`
CREATE INDEX IF NOT EXISTS idx_references_user
ON references(user_id)
`);

}

async function create({userId,type,source,analysis}){

const db = getDB();

const result = await db.query(
`
INSERT INTO references(user_id,type,source,analysis)
VALUES($1,$2,$3,$4)
RETURNING *
`,
[userId,type,source,analysis]
);

return result.rows[0];

}

module.exports={
createTable,
create
};