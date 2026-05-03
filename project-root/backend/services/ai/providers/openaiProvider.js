const axios = require("axios");
const tokenCounter = require("../tokenCounter");
const costTracker = require("../costTracker");

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

async function generateText({ prompt, userId }) {

    const response = await axios.post(
        OPENAI_URL,
        {
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ]
        },
        {
            headers: {
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
            }
        }
    );

    const text = response.data.choices[0].message.content;

    const inputTokens = tokenCounter.estimateTokens(prompt);
    const outputTokens = tokenCounter.estimateTokens(text);

    await costTracker.trackUsage({
        userId,
        provider: "openai",
        inputTokens,
        outputTokens
    });

    return text;

}

async function analyzeImage({ imageUrl, prompt, userId }) {

    const response = await axios.post(
        OPENAI_URL,
        {
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "user",
                    content: [
                        { type: "text", text: prompt },
                        { type: "image_url", image_url: { url: imageUrl } }
                    ]
                }
            ]
        },
        {
            headers: {
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
            }
        }
    );

    const text = response.data.choices[0].message.content;

    const tokens = tokenCounter.estimateImageTokens();

    await costTracker.trackUsage({
        userId,
        provider: "openai",
        inputTokens: tokens,
        outputTokens: tokenCounter.estimateTokens(text)
    });

    return text;

}

module.exports = {
    generateText,
    analyzeImage
};