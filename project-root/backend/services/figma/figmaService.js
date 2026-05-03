const axios = require("axios");

const FIGMA_API = "https://api.figma.com/v1";

function extractFileKey(figmaUrl) {

    const match =
        figmaUrl.match(/figma\.com\/file\/([a-zA-Z0-9]+)/);

    if (!match) {
        throw new Error("Invalid Figma URL");
    }

    return match[1];

}

async function getFile(figmaUrl) {

    const fileKey = extractFileKey(figmaUrl);

    const token = process.env.FIGMA_TOKEN;

    if (!token) {
        throw new Error("FIGMA_TOKEN missing");
    }

    const response =
        await axios.get(`${FIGMA_API}/files/${fileKey}`, {
            headers: {
                "X-Figma-Token": token
            }
        });

    return response.data;

}

module.exports = {
    getFile,
    extractFileKey
};