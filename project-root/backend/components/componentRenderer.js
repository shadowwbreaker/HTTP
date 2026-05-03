const { getComponent } = require("./componentRegistry");

function renderComponent(type, content) {

const component = getComponent(type);

if (!component) {
return "";
}

return component({
content
});

}

module.exports = {
renderComponent
};