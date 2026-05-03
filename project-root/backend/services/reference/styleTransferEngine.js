function applyReferenceStyle({ generatedTokens, referenceTokens }) {

    if (!referenceTokens) {
        return generatedTokens;
    }

    return {

        colors: {
            ...generatedTokens.colors,
            ...referenceTokens.colors
        },

        typography: {
            ...generatedTokens.typography,
            ...referenceTokens.typography
        },

        spacing: {
            ...generatedTokens.spacing,
            ...referenceTokens.spacing
        },

        borderRadius:
            referenceTokens.borderRadius ||
            generatedTokens.borderRadius,

        shadow:
            referenceTokens.shadow ||
            generatedTokens.shadow

    };

}

function mergeLayouts(aiLayout, referenceLayout) {

    if (!referenceLayout || referenceLayout.length === 0) {
        return aiLayout;
    }

    return referenceLayout;

}

module.exports = {
    applyReferenceStyle,
    mergeLayouts
};