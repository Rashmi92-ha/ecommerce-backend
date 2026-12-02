const required = ["MONGO_URI", "JWT_SECRET", "CLIENT_URL"];

const checkEnv = () => {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(", ")}`);
    process.exit(1);
  }
};

module.exports = checkEnv;
