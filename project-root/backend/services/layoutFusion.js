// backend/services/layoutFusion.js

function fuseLayouts(references) {

  const sections = [];

  references.forEach(ref => {

    if (!ref.layout) return;

    ref.layout.sections.forEach(section => {

      sections.push(section);

    });

  });

  const uniqueSections = [];

  const used = new Set();

  sections.forEach(s => {

    if (!used.has(s.type)) {

      uniqueSections.push(s);

      used.add(s.type);

    }

  });

  return {
    sections: uniqueSections
  };

}

module.exports = {
  fuseLayouts
};