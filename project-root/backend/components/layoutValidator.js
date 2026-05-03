const allowed = [
"navbar",
"hero",
"features",
"pricing",
"testimonials",
"faq",
"cta",
"footer"
];

function validateLayout(layout) {

if (!Array.isArray(layout)) {
throw new Error("Layout must be array");
}

const validated = [];

for (const section of layout) {

if (!section.type) continue;

if (!allowed.includes(section.type)) continue;

validated.push({
type: section.type
});

}

if (!validated.find(s => s.type === "hero")) {
validated.unshift({ type: "hero" });
}

if (!validated.find(s => s.type === "footer")) {
validated.push({ type: "footer" });
}

return validated;

}

module.exports = {
validateLayout
};