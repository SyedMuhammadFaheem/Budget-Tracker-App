require("dotenv").config();

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";
const NODE_ENV = process.env.NODE_ENV || "development";

module.exports = { PORT, JWT_SECRET, CORS_ORIGIN, NODE_ENV };
