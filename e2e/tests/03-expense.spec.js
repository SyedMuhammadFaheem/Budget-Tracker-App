const { test, expect } = require("@playwright/test");
const {
  API,
  createUserViaApi,
  seedIncome,
  seedExpense,
  today,
} = require("../helpers/api");
const { loginViaUi, waitForDashboardLoad } = require("../helpers/auth");

test.describe("Expense CRUD", () => {
  test("add expense via UI appears in the table", async ({ page, request }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedIncome(request, user.id, cookie, { amount: 5000 });
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.getByRole("button", { name: "Add New Expense" }).click();
    await page.waitForURL(/add-new-expense/);

    await page.getByLabel("Name").fill("Weekly Groceries");
    await page.getByLabel("Amount").fill("125.50");
    await page.getByLabel("Type").click();
    await page.getByTitle("Groceries").click();
    await page.getByLabel("Expense Date").fill(today());
    await page.getByRole("button", { name: "Save" }).click();

    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Weekly Groceries" })).toBeVisible();
  });

  test("empty expense form is blocked by validation", async ({ page, request }) => {
    const { user, email, password } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.goto(`/user/add-new-expense/${user.id}`);
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByText("Please enter a name!")).toBeVisible();
    expect(page.url()).toContain("add-new-expense");
  });

  test("edit expense persists the change", async ({ page, request }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedExpense(request, user.id, cookie, { name: "Original Expense", amount: 50 });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.getByRole("button", { name: "Edit expense" }).first().click();
    await page.waitForURL(/edit-expenses/);

    await page.getByRole("button", { name: "Edit Expense" }).click();
    await page.getByLabel("Name").fill("Renamed Expense");
    await page.getByRole("button", { name: "Save" }).click();

    await waitForDashboardLoad(page);
    await page.reload();
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Renamed Expense" })).toBeVisible();
  });

  test("delete expense removes the row without a page reload", async ({
    page,
    request,
  }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedExpense(request, user.id, cookie, { name: "Doomed Expense", amount: 99 });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Doomed Expense" })).toBeVisible();

    let reloaded = false;
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) reloaded = true;
    });

    await page.getByRole("button", { name: "Delete expense" }).first().click();
    await expect(page.getByRole("cell", { name: "Doomed Expense" })).toHaveCount(0);

    expect(reloaded, "delete must not trigger a full page navigation").toBe(false);

    await page.reload();
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Doomed Expense" })).toHaveCount(0);
  });

  test("negative expense amount is rejected by the API", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/expense/create-expense/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Negative", amount: -100, type: "groceries", expenseDate: today() },
    });
    expect(res.status()).toBe(400);
  });

  test("non-numeric expense amount is rejected by the API", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/expense/create-expense/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Bad", amount: "abc", type: "groceries", expenseDate: today() },
    });
    expect(res.status()).toBe(400);
  });

  test("invalid expense type enum is rejected by the API", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/expense/create-expense/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Bad type", amount: 10, type: "not_a_real_type", expenseDate: today() },
    });
    expect(res.status()).toBe(400);
  });

  test("expense create returns the record it actually created", async ({
    request,
  }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await seedExpense(request, user.id, cookie, {
      name: "Race Check",
      amount: 4242,
    });
    const created = res.body?.expense || res.body;
    expect(JSON.stringify(created)).toContain("Race Check");
  });
});
