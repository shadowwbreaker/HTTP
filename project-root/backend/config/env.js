require("dotenv").config()

const REQUIRED_ENV = [
  "PORT",
  "REDIS_URL",
  "DATABASE_URL",
  "OPENAI_API_KEY"
]

function validateEnv() {

  const missing = REQUIRED_ENV.filter(key => !process.env[key])

  if (missing.length > 0) {
    console.error("Missing ENV:", missing)
    process.exit(1)
  }

  console.log("ENV validated")

}

module.exports = {
  validateEnv
}