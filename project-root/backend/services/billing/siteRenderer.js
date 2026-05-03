function renderComponent(component) {

  const { type, props, css } = component

  if (type === "hero") {

    return `
<section style="${css}">
<h1>${props.title}</h1>
<p>${props.subtitle}</p>
</section>
`

  }

  if (type === "text") {

    return `
<section style="${css}">
<p>${props.text}</p>
</section>
`

  }

  if (type === "image") {

    return `
<img src="${props.src}" style="${css}">
`

  }

  return ""

}

function renderSite(layout, components, tokens, assets) {

  const componentHtml = components
    .map(renderComponent)
    .join("")

  const cssVariables = Object.entries(tokens)
    .map(([k, v]) => `--${k}:${v}`)
    .join(";")

  return `
<!DOCTYPE html>
<html>

<head>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<style>

:root{
${cssVariables}
}

body{
margin:0;
font-family:system-ui;
}

</style>

</head>

<body>

${componentHtml}

</body>

</html>
`

}

module.exports = {
  renderSite
}