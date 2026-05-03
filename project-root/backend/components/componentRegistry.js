const components = {

navbar: ({ content }) => `
<nav style="padding:20px;background:#111;color:white;display:flex;justify-content:space-between;">
<div>${content.logo || "Logo"}</div>
<div>
${(content.links || []).map(l => `<a style="margin:10px;color:white;" href="${l.href}">${l.label}</a>`).join("")}
</div>
</nav>
`,

hero: ({ content }) => `
<section style="padding:120px 40px;text-align:center;">
<h1>${content.title || "Hero Title"}</h1>
<p>${content.subtitle || ""}</p>
<button>${content.cta || "Get Started"}</button>
</section>
`,

features: ({ content }) => `
<section style="padding:80px;">
<h2>${content.title || "Features"}</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;">
${(content.items || []).map(f => `
<div>
<h3>${f.title}</h3>
<p>${f.text}</p>
</div>
`).join("")}
</div>
</section>
`,

pricing: ({ content }) => `
<section style="padding:80px;">
<h2>${content.title || "Pricing"}</h2>
<div style="display:flex;gap:30px;">
${(content.plans || []).map(p => `
<div style="border:1px solid #ddd;padding:30px;">
<h3>${p.name}</h3>
<h4>${p.price}</h4>
<p>${p.description}</p>
</div>
`).join("")}
</div>
</section>
`,

testimonials: ({ content }) => `
<section style="padding:80px;background:#fafafa;">
<h2>${content.title || "Testimonials"}</h2>
${(content.items || []).map(t => `
<blockquote>
<p>${t.quote}</p>
<strong>${t.author}</strong>
</blockquote>
`).join("")}
</section>
`,

faq: ({ content }) => `
<section style="padding:80px;">
<h2>${content.title || "FAQ"}</h2>
${(content.items || []).map(q => `
<div>
<strong>${q.question}</strong>
<p>${q.answer}</p>
</div>
`).join("")}
</section>
`,

cta: ({ content }) => `
<section style="padding:80px;text-align:center;background:#111;color:white;">
<h2>${content.title}</h2>
<p>${content.text}</p>
<button>${content.button}</button>
</section>
`,

footer: ({ content }) => `
<footer style="padding:40px;background:#111;color:white;text-align:center;">
<p>${content.text || "© Company"}</p>
</footer>
`

};

function getComponent(type) {

    return components[type];

}

module.exports = {
    getComponent,
    components
};