function resolveTokens(style, tokens) {

  const resolved = {}

  for (const key in style) {

    const value = style[key]

    if (typeof value === "string" && tokens[value]) {
      resolved[key] = tokens[value]
    } else {
      resolved[key] = value
    }

  }

  return resolved

}

function styleToCss(style) {

  let css = ""

  for (const key in style) {

    const value = style[key]

    const cssKey = key.replace(
      /[A-Z]/g,
      m => "-" + m.toLowerCase()
    )

    css += `${cssKey}:${value};`

  }

  return css

}

function assemble(components, tokens) {

  return components.map(component => {

    const style = resolveTokens(
      component.style || {},
      tokens
    )

    const css = styleToCss(style)

    return {
      ...component,
      css
    }

  })

}

module.exports = {
  assemble
}