const { z } = require("zod");
const logger = require("../../core/logger");

/**
 * Zod schemas for AI response validation
 * Ensures type safety and data integrity for AI-generated content
 */

// Base schema for AI responses
const baseAiResponseSchema = z.object({
  success: z.boolean().optional(),
  error: z.string().optional(),
  timestamp: z.string().optional()
});

// Layout response schema
const layoutResponseSchema = baseAiResponseSchema.extend({
  sections: z.array(z.string()).min(1).describe("Array of section types"),
  metadata: z.object({
    sectionsCount: z.number().int().positive(),
    hasNavbar: z.boolean(),
    hasFooter: z.boolean()
  }).optional()
});

// Design tokens response schema
const designTokensResponseSchema = baseAiResponseSchema.extend({
  tokens: z.object({
    colors: z.object({
      primary: z.string(),
      secondary: z.string(),
      background: z.string(),
      text: z.string()
    }),
    typography: z.object({
      fontFamily: z.string(),
      fontSize: z.string(),
      lineHeight: z.string()
    }),
    spacing: z.object({
      padding: z.string(),
      margin: z.string(),
      gap: z.string()
    }),
    assets: z.array(z.object({
      fileName: z.string(),
      url: z.string().url(),
      type: z.string()
    })).optional()
  })
});

// Content response schema
const contentResponseSchema = baseAiResponseSchema.extend({
  content: z.record(z.string(), z.any()).describe("Content for each section"),
  sections: z.array(z.string()).min(1).describe("Sections with content")
});

// Fallback response schema
const fallbackResponseSchema = baseAiResponseSchema.extend({
  fallbackUsed: z.boolean().default(true),
  originalProvider: z.string().optional(),
  fallbackProvider: z.string().optional(),
  reason: z.string().optional()
});

// Array response schema (for simple arrays)
const arrayResponseSchema = baseAiResponseSchema.extend({
  data: z.array(z.any()).min(1)
});

/**
 * Safe JSON parser with Zod validation and fallback
 */
function parseAiResponse(responseText, schema, fallback = null) {
  try {
    // Try to find JSON in the response
    let jsonString = responseText;

    // If response contains markdown or other content, try to extract JSON
    if (responseText.includes("```json") && responseText.includes("```")) {
      const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        jsonString = jsonMatch[1].trim();
      }
    }

    // Parse JSON
    let parsed;
    try {
      parsed = JSON.parse(jsonString);
    } catch (parseError) {
      logger.warn(`JSON parse failed, attempting fallback parsing: ${parseError.message}`);
      // Try to extract array if it looks like one
      if (jsonString.includes("[") && jsonString.includes("]")) {
        const arrayMatch = jsonString.match(/\[[\s\S]*\]/);
        if (arrayMatch) {
          parsed = JSON.parse(arrayMatch[0]);
        }
      }
    }

    if (!parsed) {
      throw new Error("Failed to parse JSON response");
    }

    // Validate with Zod schema
    const result = schema.safeParse(parsed);

    if (!result.success) {
      logger.warn(`Zod validation failed: ${result.error.message}`);
      // Return fallback if validation fails
      return fallback || { error: "Invalid AI response format", details: result.error.message };
    }

    return result.data;

  } catch (error) {
    logger.error(`AI response parsing failed: ${error.message}`);
    return fallback || { error: "AI response parsing failed", details: error.message };
  }
}

/**
 * Enhanced retry with backoff for AI calls
 * Includes provider fallback and comprehensive error handling
 */
async function retryAiCall(callFn, options = {}) {
  const {
    retries = 3,
    baseDelay = 1000,
    timeout = 30000,
    fallbackProviders = [],
    currentProvider = null
  } = options;

  let attempt = 0;
  let lastError = null;

  while (attempt <= retries) {
    try {
      // Apply timeout to the call
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("AI_TIMEOUT")), timeout)
      );

      const result = await Promise.race([
        callFn(),
        timeoutPromise
      ]);

      return result;

    } catch (error) {
      lastError = error;
      logger.warn(`AI call attempt ${attempt + 1} failed: ${error.message}`);

      // If this is the last attempt, try fallback providers
      if (attempt === retries && fallbackProviders.length > 0 && currentProvider) {
        logger.info(`Trying fallback providers...`);

        for (const fallbackProvider of fallbackProviders) {
          if (fallbackProvider === currentProvider) continue;

          try {
            logger.info(`Trying fallback provider: ${fallbackProvider}`);
            const fallbackResult = await callFn(fallbackProvider);
            return {
              ...fallbackResult,
              fallbackUsed: true,
              originalProvider: currentProvider,
              fallbackProvider: fallbackProvider
            };
          } catch (fallbackError) {
            logger.warn(`Fallback provider ${fallbackProvider} failed: ${fallbackError.message}`);
            lastError = fallbackError;
          }
        }
      }

      // If not last attempt, wait and retry
      if (attempt < retries) {
        const delay = baseDelay * Math.pow(2, attempt);
        logger.info(`Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        attempt++;
      } else {
        break;
      }
    }
  }

  // If all attempts failed, return error with fallback data if available
  throw {
    error: lastError.message,
    attempts: attempt,
    fallbackUsed: false,
    originalError: lastError
  };
}

/**
 * Timeout wrapper for AI calls
 * Prevents hanging requests and provides cleanup
 */
function withAiTimeout(promise, ms, cleanupFn = null) {
  const timeout = new Promise((_, reject) => {
    const timer = setTimeout(() => {
      if (cleanupFn) {
        try {
          cleanupFn();
        } catch (cleanupError) {
          logger.error(`Timeout cleanup failed: ${cleanupError.message}`);
        }
      }
      reject(new Error(`AI_TIMEOUT_AFTER_${ms}MS`));
    }, ms);

    // Clear timeout if promise resolves
    promise.then(() => clearTimeout(timer), () => clearTimeout(timer));
  });

  return Promise.race([
    promise,
    timeout
  ]);
}

module.exports = {
  baseAiResponseSchema,
  layoutResponseSchema,
  designTokensResponseSchema,
  contentResponseSchema,
  fallbackResponseSchema,
  arrayResponseSchema,
  parseAiResponse,
  retryAiCall,
  withAiTimeout
};