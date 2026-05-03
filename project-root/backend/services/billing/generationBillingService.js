const crypto = require("crypto");
const generationRepository = require("../../repositories/generationRepository");
const logger = require("../../core/logger");
const AppError = require("../../core/AppError");

function createGenerationId(userId, prompt) {
  return crypto
    .createHash("sha256")
    .update(userId + prompt + Date.now())
    .digest("hex");
}

async function startGeneration(userId, prompt, idempotencyKey = null) {
  const generationId = createGenerationId(userId, prompt);

  try {
    await generationRepository.reserveGeneration(userId, generationId, idempotencyKey);
    logger.info(`Generation ${generationId} started for user ${userId}`);
    return generationId;
  } catch (error) {
    logger.error(`Failed to start generation for user ${userId}: ${error.message}`);
    if (error.message.includes("GENERATION_LIMIT_REACHED")) {
      throw new AppError("Generation limit reached", 402);
    } else if (error.message.includes("GENERATION_ALREADY_PROCESSED")) {
      throw new AppError("Generation already in progress", 409);
    } else if (error.message.includes("GENERATION_ALREADY_EXISTS")) {
      throw new AppError("Generation with this idempotency key already exists", 409);
    }
    throw new AppError("Failed to start generation", 500);
  }
}

async function completeGeneration(generationId, idempotencyKey = null) {
  try {
    await generationRepository.commitGeneration(generationId, idempotencyKey);
    logger.info(`Generation ${generationId} completed successfully`);
  } catch (error) {
    logger.error(`Failed to complete generation ${generationId}: ${error.message}`);
    if (error.message.includes("IDEMPOTENCY_KEY_CONFLICT")) {
      throw new AppError("Idempotency key conflict", 409);
    }
    throw new AppError("Failed to complete generation", 500);
  }
}

async function failGeneration(generationId) {
  try {
    await generationRepository.failGeneration(generationId);
    logger.info(`Generation ${generationId} marked as failed`);
  } catch (error) {
    logger.error(`Failed to mark generation ${generationId} as failed: ${error.message}`);
    throw new AppError("Failed to mark generation as failed", 500);
  }
}

module.exports = {
  startGeneration,
  completeGeneration,
  failGeneration
};
