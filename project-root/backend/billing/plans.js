const plans = {
    FREE: {
        name: "Free",
        generations: 1,
        projects: 1,
        export: false,
        price: 0
    },

    STARTER: {
        name: "Starter",
        generations: 20,
        projects: 5,
        export: true,
        price: 9
    },

    CREATOR: {
        name: "Creator",
        generations: 100,
        projects: 20,
        export: true,
        price: 29
    },

    PRO: {
        name: "Pro",
        generations: 500,
        projects: 100,
        export: true,
        price: 79
    },

    AGENCY: {
        name: "Agency",
        generations: 2000,
        projects: 500,
        export: true,
        price: 199
    }
};

function getPlan(planName) {

    const key = planName?.toUpperCase();

    if (!plans[key]) {
        return plans.FREE;
    }

    return plans[key];
}

module.exports = {
    plans,
    getPlan
};