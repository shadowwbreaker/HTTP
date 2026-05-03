const projectRepository = require("../../repositories/projectRepository");

const cache = require("../cache/previewCacheService");

const renderer = require("./htmlRenderer");

async function generatePreview(projectId) {

  const cached = await cache.getPreview(projectId);

  if (cached) {
    return cached;
  }

  const layout = await projectRepository.getProjectLayout(projectId);

  const components = await projectRepository.getProjectComponents(projectId);

  const assets = await projectRepository.getProjectAssets(projectId);

  const html = renderer.renderHTML(
    layout,
    components,
    assets
  );

  await cache.setPreview(projectId, html);

  return html;

}

async function invalidatePreview(projectId) {

  await cache.invalidatePreview(projectId);

}

module.exports = {
  generatePreview,
  invalidatePreview
};