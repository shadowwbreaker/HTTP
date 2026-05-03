async function retryWithBackoff(fn, options) {

  const {
    retries,
    baseDelay
  } = options;

  let attempt = 0;

  while (attempt <= retries) {

    try {

      return await fn();

    } catch (err) {

      if (attempt === retries) {
        throw err;
      }

      const delay = baseDelay * Math.pow(2, attempt);

      await new Promise(resolve => setTimeout(resolve, delay));

      attempt++;

    }

  }

}

module.exports = retryWithBackoff;