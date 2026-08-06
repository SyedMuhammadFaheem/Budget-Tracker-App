const { uniqueEmail } = require("./api");

/**
 * Signs up a brand-new user through the real UI and waits for the dashboard.
 * Returns { email, password, username, id }.
 */
async function signupViaUi(page, overrides = {}) {
  const email = overrides.email || uniqueEmail("ui");
  const password = overrides.password || "TestPass123";
  const username = overrides.username || "UI Test User";

  await page.goto("/user/signup");
  await page.getByPlaceholder("John Doe").fill(username);
  await page.getByPlaceholder("johndoe123@example.com").fill(email);
  await page.getByPlaceholder("Password", { exact: true }).fill(password);
  await page.getByPlaceholder("Confirm Password").fill(password);
  await page.getByRole("button", { name: "Signup", exact: true }).click();

  await page.waitForURL(/\/user\/dashboard\/\d+/, { timeout: 20_000 });
  const id = page.url().match(/\/dashboard\/(\d+)/)[1];

  return { email, password, username, id };
}

/** Logs in an existing user through the UI. Does NOT assert success. */
async function loginViaUi(page, email, password) {
  await page.goto("/user/login");
  await page.getByPlaceholder("johndoe123@example.com").fill(email);
  await page.getByPlaceholder("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

/** Reads the JWT cookie object from the browser context, or undefined. */
async function getTokenCookie(context) {
  const cookies = await context.cookies();
  return cookies.find((c) => c.name === "token");
}

/** Waits for the dashboard to finish its initial data load (spinner gone). */
async function waitForDashboardLoad(page) {
  await page.waitForURL(/\/user\/dashboard\/\d+/);
  await page.getByText("Budget Overview").waitFor({ timeout: 20_000 });
}

/**
 * Reads an Ant Design Statistic card value by its title.
 * Returns the numeric value (commas stripped).
 */
async function readStatCard(page, title, nth = 0) {
  const card = page.locator(".ant-statistic").filter({
    has: page.locator(".ant-statistic-title", { hasText: new RegExp(`^${title}$`) }),
  });
  const text = await card.nth(nth).locator(".ant-statistic-content-value").innerText();
  return parseFloat(text.replace(/,/g, ""));
}

module.exports = {
  signupViaUi,
  loginViaUi,
  getTokenCookie,
  waitForDashboardLoad,
  readStatCard,
};
