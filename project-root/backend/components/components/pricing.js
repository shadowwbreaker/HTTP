function render(props) {

    const plans = props.plans || [
        {name:"Starter",price:"$10"},
        {name:"Pro",price:"$25"},
        {name:"Agency",price:"$50"}
    ];

    const items = plans.map(p => `
<div class="plan">
<h3>${p.name}</h3>
<p>${p.price}</p>
</div>
`).join("");

    return `
<section class="pricing">
<div class="container">
${items}
</div>
</section>
`;

}

module.exports = {
    render
};