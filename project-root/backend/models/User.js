const { getDB } = require("../../config/db");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function createTable() {

const db = getDB();

await db.query(`
CREATE TABLE IF NOT EXISTS users (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

email TEXT UNIQUE NOT NULL,
password TEXT NOT NULL,

role TEXT DEFAULT 'user',

created_at TIMESTAMP DEFAULT NOW(),
updated_at TIMESTAMP DEFAULT NOW()
)
`);

await db.query(`
CREATE INDEX IF NOT EXISTS idx_users_email
ON users(email)
`);

}

async function create({ email, password }) {

if (!EMAIL_REGEX.test(email)) {
throw new Error("Invalid email");
}

const db = getDB();

const result = await db.query(
`
INSERT INTO users(email,password)
VALUES($1,$2)
RETURNING *
`,
[email,password]
);

return result.rows[0];

}

async function findByEmail(email) {

const db = getDB();

const result = await db.query(
`SELECT * FROM users WHERE email=$1`,
[email]
);

return result.rows[0] || null;

}

async function findById(id) {

const db = getDB();

const result = await db.query(
`SELECT * FROM users WHERE id=$1`,
[id]
);

return result.rows[0] || null;

}

module.exports = {
createTable,
create,
findByEmail,
findById
};