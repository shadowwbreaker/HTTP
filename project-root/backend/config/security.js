module.exports = {
  bodyLimit: "1mb",

  upload: {
    maxFileSize: 5 * 1024 * 1024,
    allowedMimeTypes: [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/svg+xml",
      "application/json"
    ]
  },

  htmlSanitizer: {
    allowedTags: [
      "p",
      "b",
      "i",
      "em",
      "strong",
      "a",
      "ul",
      "ol",
      "li",
      "br",
      "span",
      "h1",
      "h2",
      "h3"
    ],

    allowedAttributes: {
      a: ["href", "name", "target"],
      span: ["class"]
    }
  }
};