function mergeColors(analyses) {

  const colors = analyses.map(a => a.designTokens.colors)

  return {
    primary: colors[0].primary,
    secondary: colors[1]?.secondary || colors[0].secondary,
    background: colors[0].background,
    text: colors[0].text
  }

}

function mergeSpacing(analyses) {

  const bases = analyses.map(a => a.designTokens.spacing.base)

  const avg = Math.round(
    bases.reduce((a, b) => a + b, 0) / bases.length
  )

  return {
    base: avg,
    scale: [4, 8, 16, 32]
  }

}

function mergeLayouts(analyses) {

  const sections = new Set()

  analyses.forEach(a => {
    a.layout.sections.forEach(s => sections.add(s))
  })

  return {
    sections: Array.from(sections)
  }

}

function fallbackMerge(analyses) {

  return {
    layout: mergeLayouts(analyses),

    components: analyses.flatMap(a => a.components),

    designTokens: {
      colors: mergeColors(analyses),
      typography: analyses[0].designTokens.typography,
      spacing: mergeSpacing(analyses)
    },

    meta: {
      sources: analyses.length,
      strategy: "fallback"
    }
  }

}

module.exports = {
  fallbackMerge
}