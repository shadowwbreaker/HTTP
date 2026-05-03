const openai = require("./providers/openaiProvider");
const anthropic = require("./providers/anthropicProvider");
const gemini = require("./providers/geminiProvider");
const costTracker = require("./costTracker");
const tokenCounter = require("./tokenCounter");
const logger = require("../core/logger");
const metrics = require("../monitoring/metrics");
const { withRetry } = require("../utils/retryWithBackoff");

const AI_ERROR_TYPES = {
  RATE_LIMIT: 'rate_limit',
  TIMEOUT: 'timeout',
  INVALID_RESPONSE: 'invalid_response',
  AUTHENTICATION: 'authentication',
  NETWORK: 'network',
  UNKNOWN: 'unknown'
};

class AIProviderError extends Error {
  constructor(message, type, provider, originalError) {
    super(message);
    this.name = 'AIProviderError';
    this.type = type;
    this.provider = provider;
    this.originalError = originalError;
  }
}

function classifyAIError(error, provider) {
  if (error.message.includes('rate limit') || error.message.includes('429')) {
    return new AIProviderError(
      `Rate limit exceeded for ${provider.name}`,
      AI_ERROR_TYPES.RATE_LIMIT,
      provider.name,
      error
    );
  }

  if (error.message.includes('timeout') || error.message.includes('ETIMEDOUT')) {
    return new AIProviderError(
      `Timeout from ${provider.name}`,
      AI_ERROR_TYPES.TIMEOUT,
      provider.name,
      error
    );
  }

  if (error.message.includes('invalid') || error.message.includes('malformed')) {
    return new AIProviderError(
      `Invalid response from ${provider.name}`,
      AI_ERROR_TYPES.INVALID_RESPONSE,
      provider.name,
      error
    );
  }

  if (error.message.includes('auth') || error.message.includes('401') || error.message.includes('403')) {
    return new AIProviderError(
      `Authentication failed for ${provider.name}`,
      AI_ERROR_TYPES.AUTHENTICATION,
      provider.name,
      error
    );
  }

  if (error.message.includes('network') || error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED')) {
    return new AIProviderError(
      `Network error from ${provider.name}`,
      AI_ERROR_TYPES.NETWORK,
      provider.name,
      error
    );
  }

  return new AIProviderError(
    `Unknown error from ${provider.name}`,
    AI_ERROR_TYPES.UNKNOWN,
    provider.name,
    error
  );
}

async function generateWithRetry({ prompt, system, modelPreference = "cheap", retryOptions = {} }) {
  const providers = selectProviders(modelPreference);
  const errors = [];

  for (const provider of providers) {
    try {
      logger.info(`Attempting AI generation with ${provider.name}`);

      // Wrap provider call with retry logic
      const result = await withRetry(
        async () => await provider.generate({ prompt, system }),
        {
          maxAttempts: 3,
          baseDelay: 1000,
          maxDelay: 5000,
          ...retryOptions,
          onRetry: (attempt, delay) => {
            logger.warn(`Retry ${attempt} for ${provider.name} in ${delay}ms`);
            metrics.aiRequests.inc({ provider: provider.name, model: 'unknown', status: 'retry' });
          }
        }
      );

      // Track cost and tokens
      const tokens = tokenCounter.count(prompt, result.text);
      await costTracker.track({
        provider: provider.name,
        tokens,
        cost: calculateCost(provider.name, tokens)
      });

      // Record success metrics
      metrics.aiRequests.inc({ provider: provider.name, model: result.model || 'unknown', status: 'success' });
      metrics.aiDuration.observe({ provider: provider.name, model: result.model || 'unknown' }, result.duration / 1000 || 1);

      logger.info(`Successfully generated with ${provider.name}: ${tokens} tokens`);
      return {
        text: result.text,
        provider: provider.name,
        tokens,
        cost: calculateCost(provider.name, tokens),
        model: result.model
      };

    } catch (error) {
      const classifiedError = classifyAIError(error, provider);
      errors.push(classifiedError);

      // Record failure metrics
      metrics.aiRequests.inc({ provider: provider.name, model: 'unknown', status: 'failed' });
      metrics.errors.inc({ type: 'ai', source: provider.name, severity: 'medium' });

      logger.error(`AI provider ${provider.name} failed: ${classifiedError.message}`);

      // Don't retry for rate limits (will fail again)
      if (classifiedError.type === AI_ERROR_TYPES.RATE_LIMIT) {
        continue;
      }

      // Continue to next provider
    }
  }

  // All providers failed
  const errorSummary = errors.map(e => `${e.provider}: ${e.type}`).join('; ');
  logger.error(`All AI providers failed: ${errorSummary}`);

  // Throw the most recent error
  throw errors[errors.length - 1] || new Error("All AI providers failed");
}

function selectProviders(pref) {
  if (pref === "quality") {
    return [anthropic, openai, gemini];
  }

  if (pref === "cheap") {
    return [gemini, openai, anthropic];
  }

  // Default: OpenAI first (most reliable), then Anthropic (best quality), then Gemini (cheapest)
  return [openai, anthropic, gemini];
}

function calculateCost(providerName, tokens) {
  // Cost per 1000 tokens (in USD)
  const costs = {
    'openai': 0.02,     // $0.02 per 1k tokens
    'anthropic': 0.03,  // $0.03 per 1k tokens
    'gemini': 0.01       // $0.01 per 1k tokens
  };

  const costPerToken = costs[providerName.toLowerCase()] || 0.02;
  return (tokens / 1000) * costPerToken;
}

module.exports = {
  generate: generateWithRetry,
  AI_ERROR_TYPES,
  AIProviderError,
  classifyAIError,
  calculateCost
};