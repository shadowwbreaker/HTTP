function extractFrames(file) {

    const frames = [];

    function walk(node) {

        if (!node) return;

        if (node.type === "FRAME") {

            frames.push({
                id: node.id,
                name: node.name,
                width: node.absoluteBoundingBox?.width,
                height: node.absoluteBoundingBox?.height,
                children: node.children || []
            });

        }

        if (node.children) {
            node.children.forEach(walk);
        }

    }

    walk(file.document);

    return frames;

}

module.exports = {
    extractFrames
};