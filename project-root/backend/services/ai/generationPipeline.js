const retryWithBackoff = require("../../utils/retryWithBackoff");
const withTimeout = require("../../utils/withTimeout");
const parseJsonSafe = require("../../utils/parseJsonSafe");

const config = require("../../config/aiConfig");

const callModel = require("./modelRouter");

const siteSchema = require("../../ai/schemas/siteSchema");

const layout = await generateLayout(prompt);

const reference = await analyzeReference(referenceUrl);

const tokens = await generateDesignTokens(style);

const components = await mapComponents(layout);

async function generateSite(prompt) {

  for (const model of config.fallbackModels) {

    try {

      const result = await retryWithBackoff(async () => {

        const rawResponse = await withTimeout(

          callModel(model, prompt),

          config.timeout

        );

        if (rawResponse.length > config.maxResponseSize) {
          throw new Error("RESPONSE_TOO_LARGE");
        }

        const json = parseJsonSafe(rawResponse);

        const validated = siteSchema.parse(json);

        return validated;

      }, {

        retries: config.maxRetries,

        baseDelay: config.retryBaseDelay

      });

      return result;

    } catch (err) {

      console.error("AI model failed", model, err.message);

      continue;

    }

  }

  throw new Error("ALL_AI_MODELS_FAILED");

}

module.exports = generateSite;