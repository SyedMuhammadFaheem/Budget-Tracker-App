const { defineConfig, devices } = require("@playwright/test");
const path = require("path");

const SERVER_DIR = path.resolve(__dirname, "../server");
const CLIENT_DIR = path.resolve(__dirname, "../client/budget-tracker-app");

module.exports = defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 60_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    actionTimeout: 15_000,
  },

  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],

  webServer: [
    {
      command: "npm start",
      cwd: SERVER_DIR,
      port: 3001,
      reuseExistingServer: false,
      timeout: 60_000,
      env: {
        ...process.env,
        PORT: "3001",
        DB_NAME: "bta_e2e_test",
        NODE_ENV: "development",
        CORS_ORIGIN: "http://localhost:3000",
        JWT_SECRET: "e2e_test_secret_do_not_use_in_production_abcdef123456",
        AUTH_RATE_LIMIT_MAX: "5000",
        RATE_LIMIT_MAX: "100000",
      },
    },
    {
      command: "npm start",
      cwd: CLIENT_DIR,
      port: 3000,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        ...process.env,
        BROWSER: "none",
        PORT: "3000",
        REACT_APP_API_URL: "http://localhost:3001",
      },
    },
  ],
});
