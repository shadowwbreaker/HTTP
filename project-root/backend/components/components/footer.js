function render(props) {

    return `
<footer class="footer">
<div class="container">

<p>${props.text || "© 2026 AI Website Builder"}</p>

</div>
</footer>
`;

}

module.exports = {
    render
};