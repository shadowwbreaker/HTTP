const axios = require("axios");
const tokenCounter = require("../tokenCounter");
const costTracker = require("../costTracker");

const URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`;

async function generateText({ prompt, userId }) {

    const response = await axios.post(URL, {
        contents: [
            {
                parts: [
                    {
                        text: prompt
                    }
                ]
            }
        ]
    });

    const text =
        response.data.candidates[0].content.parts[0].text;

    const inputTokens = tokenCounter.estimateTokens(prompt);
    const outputTokens = tokenCounter.estimateTokens(text);

    await costTracker.trackUsage({
        userId,
        provider: "gemini",
        inputTokens,
        outputTokens
    });

    return text;

}

async function analyzeImage({ imageBase64, prompt, userId }) {

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await axios.post(url, {
        contents: [
            {
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            mimeType: "image/png",
                            data: imageBase64
                        }
                    }
                ]
            }
        ]
    });

    const text =
        response.data.candidates[0].content.parts[0].text;

    const tokens = tokenCounter.estimateImageTokens();

    await costTracker.trackUsage({
        userId,
        provider: "gemini",
        inputTokens: tokens,
        outputTokens: tokenCounter.estimateTokens(text)
    });

    return text;

}

module.exports = {
    generateText,
    analyzeImage
};