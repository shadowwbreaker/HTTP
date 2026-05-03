function generatePreviewHTML({ layout, content, tokens }) {

    const style = `
<style>
body{
font-family:${tokens.typography?.fontFamily || "Arial"};
background:${tokens.colors?.background || "#ffffff"};
color:${tokens.colors?.text || "#000"};
padding:0;
margin:0;
}

section{
padding:60px;
border-bottom:1px solid #eee;
}
</style>
`;

    const sections = layout
        .map(section => {

            const c = content[section.type] || {};

            return `
<section>
<h2>${c.title || section.type}</h2>
<p>${c.text || ""}</p>
</section>
`;

        })
        .join("\n");

    return `
<html>
<head>
${style}
</head>
<body>
${sections}
</body>
</html>
`;

}

module.exports = {
    generatePreviewHTML
};