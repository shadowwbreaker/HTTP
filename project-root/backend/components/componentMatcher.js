const { components } = require("./componentRegistry");

function matchComponent(sectionType) {

if (components[sectionType]) {
return sectionType;
}

return null;

}

function matchLayout(layout) {

return layout.map(section => {

const match = matchComponent(section.type);

if (!match) {
return null;
}

return {
type: match
};

}).filter(Boolean);

}

module.exports = {
matchComponent,
matchLayout
};