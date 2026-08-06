const { test, expect } = require("@playwright/test");
const { createUserViaApi, seedIncome, seedExpense, seedSaving } = require("../helpers/api");
const { loginViaUi, waitForDashboardLoad, readStatCard } = require("../helpers/auth");

test.describe("Dashboard numbers", () => {
  test("fresh user sees zeroed totals", async ({ page, request }) => {
    const { email, password } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    // First set of cards = current month
    expect(await readStatCard(page, "Current Balance", 0)).toBe(0);
    expect(await readStatCard(page, "Total Income", 0)).toBe(0);
    expect(await readStatCard(page, "Total Expenses", 0)).toBe(0);
  });

  test("totals reflect seeded income and expenses exactly", async ({
    page,
    request,
  }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);

    const inc = await seedIncome(request, user.id, cookie, { amount: 1000 });
    const exp = await seedExpense(request, user.id, cookie, {
      amount: 300,
      skipIncome: true,
    });
    expect(inc.status, `seed income failed: ${JSON.stringify(inc.body)}`).toBeLessThan(300);
    expect(exp.status, `seed expense failed: ${JSON.stringify(exp.body)}`).toBeLessThan(300);

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    // Month cards (first occurrence of each title)
    expect(await readStatCard(page, "Total Income", 0)).toBe(1000);
    expect(await readStatCard(page, "Total Expenses", 0)).toBe(300);
    expect(
      await readStatCard(page, "Current Balance", 0),
      "Current Balance must equal month income minus month expenses"
    ).toBe(700);

    // All-time cards (second occurrence)
    expect(await readStatCard(page, "Total Income", 1)).toBe(1000);
    expect(await readStatCard(page, "Total Expenses", 1)).toBe(300);
    expect(await readStatCard(page, "Current Balance", 1)).toBe(700);
  });

  test("seeded records appear in the history tables", async ({ page, request }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedIncome(request, user.id, cookie, { name: "Freelance Gig", amount: 250 });
    await seedExpense(request, user.id, cookie, {
      name: "Bus Ticket",
      amount: 20,
      skipIncome: true,
    });
    await seedSaving(request, user.id, cookie, { name: "Emergency Fund" });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await expect(page.getByRole("cell", { name: "Freelance Gig" })).toBeVisible();
    await expect(page.getByRole("cell", { name: "Bus Ticket" })).toBeVisible();
    await expect(page.getByRole("cell", { name: "Emergency Fund" })).toBeVisible();
  });

  test("saving goal progress section renders for a user with a goal", async ({
    page,
    request,
  }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedIncome(request, user.id, cookie, { amount: 2000 });
    await seedExpense(request, user.id, cookie, { amount: 500, skipIncome: true });
    await seedSaving(request, user.id, cookie, { name: "Car Fund", targetAmount: 3000 });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await expect(page.getByText("Saving Goal Progress").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Car Fund" })).toBeVisible();
  });

  test("dashboard does not fire an unbounded number of API requests (no infinite loop)", async ({
    page,
    request,
  }) => {
    const { email, password } = await createUserViaApi(request);

    let apiCalls = 0;
    page.on("request", (req) => {
      if (req.url().includes("localhost:3001")) apiCalls++;
    });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);
    await page.waitForTimeout(4000);

    expect(
      apiCalls,
      "an unbounded request count indicates a useEffect loop"
    ).toBeLessThan(20);
  });
});
