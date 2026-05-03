function layoutKey(hash) {
  return `layout:${hash}`;
}

function referenceKey(hash) {
  return `reference:${hash}`;
}

function componentKey(hash) {
  return `component:${hash}`;
}

function designTokenKey(hash) {
  return `design:${hash}`;
}

module.exports = {
  layoutKey,
  referenceKey,
  componentKey,
  designTokenKey
};