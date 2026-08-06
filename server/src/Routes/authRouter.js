const express = require("express");
const authRouter = express.Router();
const authController = require("../Controllers/authController");
const authenticate = require("../middleware/authenticate");
const { loginRules, signupRules, handleValidation } = require("../middleware/validate");

const authRateLimit = require("express-rate-limit")({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  message: { error: "Too many attempts, please try again later." },
});

authRouter.post("/login", authRateLimit, loginRules, handleValidation, authController.login);
authRouter.post("/signup", authRateLimit, signupRules, handleValidation, authController.signup);
authRouter.post("/oauth/register", authRateLimit, authController.google);
authRouter.post("/logout", authenticate, authController.logout);
authRouter.get("/me", authenticate, authController.me);

module.exports = authRouter;
