const previewService = require("../services/preview/previewService");

async function preview(req, res, next) {

  try {

    const { projectId } = req.params;

    const html = await previewService.generatePreview(projectId);

    res.setHeader("Content-Type", "text/html");

    res.send(html);

  } catch (err) {
    next(err);
  }

}

module.exports = {
  preview
};