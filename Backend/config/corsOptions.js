const config = require("./env");

const allowedOrigin = [
  config.clientUrl,
  "http://localhost:5500",
  "http://127.0.0.1:5500",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigin.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"), false);
    }
  },
  credentials: true,
};

module.exports = corsOptions;
