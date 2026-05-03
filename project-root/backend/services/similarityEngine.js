function applySimilarity(referenceData, similarity) {

    const layout = referenceData.layout;

    const limited = layout.slice(
        0,
        Math.max(3, Math.floor(layout.length * similarity))
    );

    return {
        tokens: referenceData.tokens,
        layout: limited
    };

}

module.exports = {
    applySimilarity
};