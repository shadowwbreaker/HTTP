const { validateLayout } = require("./layoutValidator");
const { matchLayout } = require("./componentMatcher");
const { renderComponent } = require("./componentRenderer");

function assembleSite(layout, content = {}, tokens = {}) {

const validated = validateLayout(layout);

const matched = matchLayout(validated);

const body = matched
.map(section => {

const sectionContent = content[section.type] || {};

return renderComponent(
section.type,
sectionContent
);

})
.join("\n");

const style = `
<style>
body{
font-family:${tokens?.typography?.fontFamily || "Arial"};
margin:0;
padding:0;
}
button{
padding:12px 20px;
border:none;
background:#111;
color:white;
cursor:pointer;
}
</style>
`;

return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
${style}
</head>
<body>
${body}
</body>
</html>
`;

}

module.exports = {
assembleSite
};