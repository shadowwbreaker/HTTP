const components = {

    navbar: {
        type: "navbar",
        props: ["logo", "links", "cta"],
        schema: {
            logo: "string",
            links: "array",
            cta: "string"
        }
    },

    hero: {
        type: "hero",
        props: ["title", "subtitle", "cta", "image"],
        schema: {
            title: "string",
            subtitle: "string",
            cta: "string",
            image: "string"
        }
    },

    features: {
        type: "features",
        props: ["title", "items"],
        schema: {
            title: "string",
            items: "array"
        }
    },

    pricing: {
        type: "pricing",
        props: ["plans"],
        schema: {
            plans: "array"
        }
    },

    testimonials: {
        type: "testimonials",
        props: ["title", "items"],
        schema: {
            title: "string",
            items: "array"
        }
    },

    faq: {
        type: "faq",
        props: ["items"],
        schema: {
            items: "array"
        }
    },

    cta: {
        type: "cta",
        props: ["title", "button"],
        schema: {
            title: "string",
            button: "string"
        }
    },

    footer: {
        type: "footer",
        props: ["links", "copyright"],
        schema: {
            links: "array",
            copyright: "string"
        }
    }

};

function getComponent(name) {

    if (!components[name]) {
        throw new Error(`Component ${name} not found`);
    }

    return components[name];
}

function listComponents() {
    return Object.keys(components);
}

module.exports = {
    getComponent,
    listComponents
};