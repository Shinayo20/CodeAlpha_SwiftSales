const express = require("express");
const cors = require("cors");
const pinoHttp = require("pino-http");
const helmet = require("helmet");
const logger = require("./utils/logger");
const rateLimiter = require("./middlewares/rateLimit");
const cookieParser = require("cookie-parser");
const corsOptions = require("./config/corsOptions");
const { notFound, errorHandler } = require("./middlewares/errorHandlers");
const { handleWebhook } = require("./controllers/paymentController");

const app = express();

app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'sha256-vvt4KWwuNr51XfE5m+hzeNEGhiOfZzG97ccfqGsPwvE='",
        ],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: [
          "'self'",
          "http://127.0.0.1:3500",
          "http://127.0.0.1:5500",
        ],
      },
    },
  }),
);
app.use(cors(corsOptions));
app.use(
  pinoHttp({
    logger,
    autoLogging: { ignore: (req) => req.url === "/health" },
  }),
);

app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleWebhook,
);

app.use(rateLimiter);
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/carts", require("./routes/cartRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
