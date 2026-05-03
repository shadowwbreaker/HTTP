function fuse(analyses) {

    const tokens = {};
    const layoutCount = {};

    analyses.forEach(analysis => {

        Object.keys(analysis.tokens).forEach(key => {

            if (!tokens[key]) {

                tokens[key] = analysis.tokens[key];

            }

        });

        analysis.layout.forEach(section => {

            if (!layoutCount[section]) {

                layoutCount[section] = 0;

            }

            layoutCount[section]++;

        });

    });

    const layout = Object.keys(layoutCount)
        .sort((a,b) => layoutCount[b] - layoutCount[a]);

    return {
        tokens,
        layout
    };

}

module.exports = {
    fuse
};