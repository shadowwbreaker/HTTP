const exportService = require("../services/export/exportService");

async function exportSite(req, res, next) {

    try {

        const { layout, content, type } = req.body;

        const result = await exportService.exportSite({
            layout,
            content,
            type
        });

        res.json(result);

    } catch (err) {
        next(err);
    }

}

module.exports = {
    exportSite
};