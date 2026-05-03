const { getDB } = require("../../config/db");

async function createTable(){

const db = getDB();

await db.query(`
CREATE TABLE IF NOT EXISTS sites (

id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

project_id UUID NOT NULL,

layout JSONB,
content JSONB,

export_path TEXT,

created_at TIMESTAMP DEFAULT NOW(),

FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
)
`);

await db.query(`
CREATE INDEX IF NOT EXISTS idx_sites_project
ON sites(project_id)
`);

}

async function create({projectId,layout,content,exportPath}){

const db = getDB();

const result = await db.query(
`
INSERT INTO sites(project_id,layout,content,export_path)
VALUES($1,$2,$3,$4)
RETURNING *
`,
[projectId,layout,content,exportPath]
);

return result.rows[0];

}

module.exports={
createTable,
create
};