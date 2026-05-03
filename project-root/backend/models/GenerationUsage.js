const { getDB } = require("../../config/db");

async function createTable(){

const db = getDB();

await db.query(`
CREATE TABLE IF NOT EXISTS generation_usage (

id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

user_id UUID NOT NULL,

tokens INTEGER,
provider TEXT,

cost NUMERIC(10,6),

created_at TIMESTAMP DEFAULT NOW(),

FOREIGN KEY(user_id) REFERENCES users(id)
)
`);

await db.query(`
CREATE INDEX IF NOT EXISTS idx_usage_user
ON generation_usage(user_id)
`);

}

async function track({userId,tokens,provider,cost}){

const db = getDB();

await db.query(
`
INSERT INTO generation_usage(user_id,tokens,provider,cost)
VALUES($1,$2,$3,$4)
`,
[userId,tokens,provider,cost]
);

}

module.exports={
createTable,
track
};