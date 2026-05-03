function render(props) {

    return `
<section class="hero">
<div class="container">

<h1>${props.title || "Build your website with AI"}</h1>

<p>${props.subtitle || "Generate beautiful sites instantly"}</p>

<button>${props.cta || "Get Started"}</button>

</div>
</section>
`;

}

module.exports = {
    render
};