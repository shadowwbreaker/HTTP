module.exports = {

  defaultJobOptions: {

    attempts: 5,

    backoff: {
      type: "exponential",
      delay: 2000
    },

    removeOnComplete: 1000,
    removeOnFail: 5000

  },

  jobTimeout: 120000,

  priorities: {
    high: 1,
    normal: 5,
    low: 10
  }

};