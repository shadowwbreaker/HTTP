const openai = require("./providers/openaiProvider");
const gemini = require("./providers/geminiProvider");

async function analyzeImage({ imageUrl, imageBase64, prompt, userId }) {

    try {

        if (imageUrl) {

            return await openai.analyzeImage({
                imageUrl,
                prompt,
                userId
            });

        }

        if (imageBase64) {

            return await gemini.analyzeImage({
                imageBase64,
                prompt,
                userId
            });

        }

        throw new Error("No image provided");

    } catch (err) {

        if (imageBase64) {

            return gemini.analyzeImage({
                imageBase64,
                prompt,
                userId
            });

        }

        throw err;

    }

}

module.exports = {
    analyzeImage
};