function parseJsonSafe(text) {

  try {

    const jsonStart = text.indexOf("{");

    const jsonString = text.slice(jsonStart);

    return JSON.parse(jsonString);

  } catch (err) {

    throw new Error("INVALID_JSON");

  }

}

module.exports = parseJsonSafe;