// backend/services/figmaLayoutConverter.js

function convertFramesToLayout(frames) {

  const sections = [];

  frames.forEach(frame => {

    let type = "section";

    const name = frame.name.toLowerCase();

    if (name.includes("hero")) type = "hero";
    else if (name.includes("feature")) type = "features";
    else if (name.includes("price")) type = "pricing";
    else if (name.includes("testimonial")) type = "testimonials";
    else if (name.includes("footer")) type = "footer";
    else if (name.includes("nav")) type = "navbar";

    sections.push({
      type,
      data: {}
    });

  });

  return {
    sections
  };

}

module.exports = {
  convertFramesToLayout
};