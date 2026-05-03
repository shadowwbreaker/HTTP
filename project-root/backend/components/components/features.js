function render(props) {

    const features = props.items || [
        { title:"Fast", text:"Generate websites instantly"},
        { title:"AI Powered", text:"Modern AI models"},
        { title:"Responsive", text:"Works on all devices"}
    ];

    const items = features.map(f => `
<div class="feature">
<h3>${f.title}</h3>
<p>${f.text}</p>
</div>
`).join("");

    return `
<section class="features">
<div class="container">
${items}
</div>
</section>
`;

}

module.exports = {
    render
};