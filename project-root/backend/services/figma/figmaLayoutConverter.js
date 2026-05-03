function convertFramesToLayout(frames) {

    const layout = [];

    frames.forEach(frame => {

        const name =
            frame.name.toLowerCase();

        if (name.includes("hero")) {
            layout.push({ type: "hero" });
            return;
        }

        if (name.includes("feature")) {
            layout.push({ type: "features" });
            return;
        }

        if (name.includes("pricing")) {
            layout.push({ type: "pricing" });
            return;
        }

        if (name.includes("faq")) {
            layout.push({ type: "faq" });
            return;
        }

        if (name.includes("testimonial")) {
            layout.push({ type: "testimonials" });
            return;
        }

        if (name.includes("footer")) {
            layout.push({ type: "footer" });
            return;
        }

        if (name.includes("cta")) {
            layout.push({ type: "cta" });
            return;
        }

    });

    if (!layout.find(l => l.type === "hero")) {
        layout.unshift({ type: "hero" });
    }

    if (!layout.find(l => l.type === "footer")) {
        layout.push({ type: "footer" });
    }

    return layout;

}

module.exports = {
    convertFramesToLayout
};