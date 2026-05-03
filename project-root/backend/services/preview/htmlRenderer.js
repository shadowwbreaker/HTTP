function renderComponents(components) {

  let html = "";

  for (const component of components) {

    const { type, props } = component;

    if (type === "hero") {

      html += `
      <section class="hero">
        <h1>${props.title}</h1>
        <p>${props.subtitle}</p>
      </section>
      `;

    }

    if (type === "text") {

      html += `
      <section class="text">
        <p>${props.text}</p>
      </section>
      `;

    }

    if (type === "image") {

      html += `
      <img src="${props.src}" alt="">
      `;

    }

  }

  return html;

}

function renderHTML(layout, components, assets) {

  const componentHTML = renderComponents(components);

  const cssLinks = assets
    .map(a => `<link rel="stylesheet" href="${a}">`)
    .join("");

  return `
  <!DOCTYPE html>
  <html>
  <head>
  <meta charset="UTF-8">
  <title>Preview</title>
  ${cssLinks}
  <style>
  body { font-family: Arial; margin:0; padding:0 }
  .hero { padding:80px; text-align:center }
  .text { padding:40px }
  </style>
  </head>
  <body>

  ${componentHTML}

  </body>
  </html>
  `;

}

module.exports = {
  renderHTML
};