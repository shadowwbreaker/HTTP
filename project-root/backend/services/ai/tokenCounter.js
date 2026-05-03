function estimateTokens(text) {

    if (!text) return 0;

    const words = text.split(/\s+/).length;

    return Math.ceil(words * 1.35);

}

function estimateImageTokens() {

    return 1000;

}

module.exports = {
    estimateTokens,
    estimateImageTokens
};