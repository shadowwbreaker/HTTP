const axios = require("axios");
const tokenCounter = require("../tokenCounter");
const costTracker = require("../costTracker");

const URL = "https://api.anthropic.com/v1/messages";

async function generateText({ prompt, userId }) {

    const response = await axios.post(
        URL,
        {
            model: "claude-3-sonnet-20240229",
            max_tokens: 2048,
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ]
        },
        {
            headers: {
                "x-api-key": process.env.ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01"
            }
        }
    );

    const text = response.data.content[0].text;

    const inputTokens = tokenCounter.estimateTokens(prompt);
    const outputTokens = tokenCounter.estimateTokens(text);

    await costTracker.trackUsage({
        userId,
        provider: "anthropic",
        inputTokens,
        outputTokens
    });

    return text;

}

module.exports = {
    generateText
};