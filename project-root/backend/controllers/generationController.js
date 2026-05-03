const generationBilling = require("../services/billing/generationBillingService");
const addGenerationJob = require("../services/queue/generationProducer");
const logger = require("../core/logger");
const AppError = require("../core/AppError");
const db = require("../database/db");

async function generate(req, res, next) {
  try {
    const userId = req.user.id;
    const prompt = req.body.prompt;
    const idempotencyKey = req.headers['idempotency-key'] || req.body.idempotencyKey;

    if (idempotencyKey) {
      // Check for existing generation with this idempotency key
      const existingGeneration = await checkIdempotency(idempotencyKey, userId);
      if (existingGeneration) {
        logger.info(`Idempotency key ${idempotencyKey} reused for user ${userId}`);
        return res.json({
          generationId: existingGeneration.generation_id,
          status: 'existing',
          message: 'Returning existing generation for idempotency key'
        });
      }
    }

    const generationId = await generationBilling.startGeneration(userId, prompt);

    // Store idempotency key if provided
    if (idempotencyKey) {
      await storeIdempotencyKey(idempotencyKey, userId, generationId);
    }

    await addGenerationJob({
      generationId,
      userId,
      prompt,
      idempotencyKey
    });

    res.json({
      generationId
    });

  } catch (err) {
    next(err);
  }
}

async function checkIdempotency(idempotencyKey, userId) {
  try {
    const result = await db.pool.query(
      `SELECT generation_id, status
      FROM generation_idempotency
      WHERE idempotency_key = $1 AND user_id = $2`,
      [idempotencyKey, userId]
    );

    if (result.rowCount > 0) {
      return result.rows[0];
    }
    return null;
  } catch (error) {
    logger.error(`Idempotency check failed: ${error.message}`);
    throw new AppError("Idempotency check failed", 500);
  }
}

async function storeIdempotencyKey(idempotencyKey, userId, generationId) {
  try {
    await db.pool.query(
      `INSERT INTO generation_idempotency
      (idempotency_key, user_id, generation_id, created_at)
      VALUES ($1, $2, $3, NOW())
      ON CONFLICT (idempotency_key) DO NOTHING`,
      [idempotencyKey, userId, generationId]
    );
  } catch (error) {
    logger.error(`Failed to store idempotency key: ${error.message}`);
    // Non-critical error, continue execution
  }
}

module.exports = {
  generate
};