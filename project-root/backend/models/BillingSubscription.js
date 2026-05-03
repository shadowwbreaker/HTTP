const { getDB } = require("../../config/db");

async function createTable(){

const db = getDB();

await db.query(`
CREATE TABLE IF NOT EXISTS billing_subscriptions (

id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

user_id UUID NOT NULL,

plan TEXT NOT NULL,

status TEXT DEFAULT 'active',

current_period_end TIMESTAMP,

stripe_subscription_id TEXT,

created_at TIMESTAMP DEFAULT NOW(),

FOREIGN KEY(user_id) REFERENCES users(id)
)
`);

await db.query(`
CREATE INDEX IF NOT EXISTS idx_billing_user
ON billing_subscriptions(user_id)
`);

}

async function create({userId,plan,stripeId}){

const db = getDB();

const result = await db.query(
`
INSERT INTO billing_subscriptions(user_id,plan,stripe_subscription_id)
VALUES($1,$2,$3)
RETURNING *
`,
[userId,plan,stripeId]
);

return result.rows[0];

}

async function findByUser(userId){

const db = getDB();

const result = await db.query(
`
SELECT * FROM billing_subscriptions
WHERE user_id=$1
ORDER BY created_at DESC
LIMIT 1
`,
[userId]
);

return result.rows[0] || null;

}

module.exports={
createTable,
create,
findByUser
};