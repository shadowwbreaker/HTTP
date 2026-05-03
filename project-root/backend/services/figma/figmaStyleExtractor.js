function extractStyles(file) {

    const styles = {
        colors: new Set(),
        fonts: new Set()
    };

    function walk(node) {

        if (!node) return;

        if (node.fills) {

            node.fills.forEach(fill => {

                if (fill.color) {

                    const { r, g, b } = fill.color;

                    const hex =
                        "#" +
                        [r, g, b]
                        .map(v =>
                            Math.round(v * 255)
                            .toString(16)
                            .padStart(2, "0")
                        )
                        .join("");

                    styles.colors.add(hex);

                }

            });

        }

        if (node.style?.fontFamily) {
            styles.fonts.add(node.style.fontFamily);
        }

        if (node.children) {
            node.children.forEach(walk);
        }

    }

    walk(file.document);

    return {
        colors: Array.from(styles.colors),
        fonts: Array.from(styles.fonts)
    };

}

module.exports = {
    extractStyles
};