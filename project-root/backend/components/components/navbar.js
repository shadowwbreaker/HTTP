function render(props) {

    const links = props.links || ["Home","Features","Pricing","Contact"];

    const items = links.map(l => `<a href="#">${l}</a>`).join("");

    return `
<header class="navbar">
<div class="container">
<div class="logo">${props.logo || "LOGO"}</div>
<nav>${items}</nav>
</div>
</header>
`;

}

module.exports = {
    render
};