// backend/services/wireframeSectionMapper.js

function mapWireframeSections(layout) {

  const sections = [];

  layout.sections.forEach(section => {

    const type = section.type.toLowerCase();

    switch(type) {

      case "navbar":
        sections.push({ type: "navbar", data: {} });
        break;

      case "hero":
        sections.push({ type: "hero", data: {} });
        break;

      case "features":
        sections.push({ type: "features", data: {} });
        break;

      case "pricing":
        sections.push({ type: "pricing", data: {} });
        break;

      case "testimonials":
        sections.push({ type: "testimonials", data: {} });
        break;

      case "footer":
        sections.push({ type: "footer", data: {} });
        break;

      default:
        sections.push({ type: "section", data: {} });

    }

  });

  return {
    sections
  };

}

module.exports = {
  mapWireframeSections
};