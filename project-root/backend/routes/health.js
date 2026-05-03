const express = require("express");
const router = express.Router();

const metrics =
require("../core/metrics");

router.get("/health", async (req, res) => {

    try {

        const data =
        metrics.getMetrics();

        res.json({

            status: "ok",

            timestamp: Date.now(),

            metrics: data

        });

    } catch (error) {

        metrics.registerError();

        res.status(500).json({

            status: "error",

            message: error.message

        });

    }

});

module.exports = router;