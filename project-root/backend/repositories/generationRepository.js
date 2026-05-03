const { withTransaction } = require("../database/db");

async function reserveGeneration(userId, generationId, idempotencyKey = null) {
  return withTransaction(async (client) => {
    // Check for existing generation with the same idempotency key
    if (idempotencyKey) {
      const existing = await client.query(
        `
        SELECT *
        FROM generation_pipelines
        WHERE idempotency_key = $1
        FOR UPDATE
        `,
        [idempotencyKey]
      );

      if (existing.rowCount > 0) {
        throw new Error("GENERATION_ALREADY_EXISTS");
      }
    }

    const usage = await client.query(
      `
      SELECT *
      FROM user_generation_usage
      WHERE user_id = $1
      FOR UPDATE
      `,
      [userId]
    );

    if (usage.rowCount === 0) {
      throw new Error("USAGE_RECORD_NOT_FOUND");
    }

    const row = usage.rows[0];

    if (row.used_generations >= row.generation_limit) {
      throw new Error("GENERATION_LIMIT_REACHED");
    }

    // Initialize pipeline record with idempotency key
    await client.query(
      `
      INSERT INTO generation_pipelines (
        id,
        user_id,
        status,
        idempotency_key,
        created_at,
        updated_at
      )
      VALUES ($1, $2, 'pending', $3, NOW(), NOW())
      ON CONFLICT (id) DO NOTHING
      `,
      [generationId, userId, idempotencyKey]
    );

    // Create generation lock
    await client.query(
      `
      INSERT INTO generation_locks (
        generation_id,
        user_id,
        status,
        created_at
      )
      VALUES ($1,$2,'reserved',NOW())
      ON CONFLICT (generation_id) DO NOTHING
      `,
      [generationId, userId]
    );

    const lock = await client.query(
      `
      SELECT *
      FROM generation_locks
      WHERE generation_id = $1
      `,
      [generationId]
    );

    if (lock.rowCount === 0 || lock.rows[0].status !== "reserved") {
      throw new Error("GENERATION_ALREADY_PROCESSED");
    }

    // Only increment usage if this is not a duplicate request
    // (usage was already incremented in the original request)
    if (!idempotencyKey) {
      await client.query(
        `
        UPDATE user_generation_usage
        SET used_generations = used_generations + 1
        WHERE user_id = $1
        `,
        [userId]
      );
    }

    return {
      success: true
    };
  });
}

async function commitGeneration(generationId, idempotencyKey = null) {
  return withTransaction(async (client) => {

    const lock = await client.query(
      `
      SELECT *
      FROM generation_locks
      WHERE generation_id = $1
      FOR UPDATE
      `,
      [generationId]
    );

    if (lock.rowCount === 0) {
      throw new Error("GENERATION_LOCK_NOT_FOUND");
    }

    if (lock.rows[0].status === "completed") {
      return;
    }

    // Check idempotency if provided
    if (idempotencyKey) {
      const existing = await client.query(
        `
        SELECT *
        FROM generation_idempotency
        WHERE idempotency_key = $1
        `,
        [idempotencyKey]
      );

      if (existing.rowCount > 0) {
        if (existing.rows[0].generation_id !== generationId) {
          throw new Error("IDEMPOTENCY_KEY_CONFLICT");
        }
        // Already processed, return early
        return;
      }
    }

    // Update generation lock status
    await client.query(
      `
      UPDATE generation_locks
      SET status='completed',
      completed_at=NOW()
      WHERE generation_id=$1
      `,
      [generationId]
    );

    // Decrement user credits (actual billing)
    const userId = lock.rows[0].user_id;
    await client.query(
      `
      UPDATE user_generation_usage
      SET used_generations = used_generations + 1
      WHERE user_id = $1
      `,
      [userId]
    );

    // Store idempotency key if provided
    if (idempotencyKey) {
      await client.query(
        `
        INSERT INTO generation_idempotency
        (idempotency_key, user_id, generation_id, created_at)
        VALUES ($1, $2, $3, NOW())
        ON CONFLICT (idempotency_key) DO NOTHING
        `,
        [idempotencyKey, userId, generationId]
      );
    }

  });
}

async function failGeneration(generationId) {
  return withTransaction(async (client) => {

    const lock = await client.query(
      `
      SELECT *
      FROM generation_locks
      WHERE generation_id=$1
      FOR UPDATE
      `,
      [generationId]
    );

    if (lock.rowCount === 0) return;

    if (lock.rows[0].status !== "reserved") return;

    await client.query(
      `
      UPDATE user_generation_usage
      SET used_generations = used_generations - 1
      WHERE user_id=$1
      `,
      [lock.rows[0].user_id]
    );

    await client.query(
      `
      UPDATE generation_locks
      SET status='failed'
      WHERE generation_id=$1
      `,
      [generationId]
    );

  });
}

module.exports = {
  reserveGeneration,
  commitGeneration,
  failGeneration
};