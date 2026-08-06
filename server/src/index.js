require("dotenv").config();
const appDataSource = require("./config/db");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
const pinoHttp = require("pino-http");
const { PORT, CORS_ORIGIN } = require("./config");
const authRoutes = require("./Routes/authRouter");
const userRoutes = require("./Routes/userRouter");
const expenseRoutes = require("./Routes/expenseRouter");
const incomeRoutes = require("./Routes/incomeRouter");
const savingRoutes = require("./Routes/savingRouter");

const app = express();

app.use(helmet());
app.use(pinoHttp());
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 200,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

app.use("/user", authRoutes);
app.use("/user", userRoutes);
app.use("/expense", expenseRoutes);
app.use("/income", incomeRoutes);
app.use("/saving", savingRoutes);

appDataSource
  .initialize()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is listening at ${PORT}!`);
    });
  })
  .catch((error) => {
    console.error("Unable to connect to database:", error);
    process.exit(1);
  });
