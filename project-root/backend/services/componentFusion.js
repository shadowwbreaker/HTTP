const { getComponent } = require("./componentLibrary");

function fuseComponents(layout) {

    const result = {};

    layout.forEach(section => {

        const component = getComponent(section);

        result[section] = {
            component: component.type,
            schema: component.schema
        };

    });

    return result;

}

module.exports = {
    fuseComponents
};