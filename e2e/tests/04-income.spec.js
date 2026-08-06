const { test, expect } = require("@playwright/test");
const { API, createUserViaApi, seedIncome, today } = require("../helpers/api");
const { loginViaUi, waitForDashboardLoad } = require("../helpers/auth");

test.describe("Income CRUD", () => {
  test("add income via UI appears in the table", async ({ page, request }) => {
    const { email, password } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.getByRole("button", { name: "Add New Income" }).click();
    await page.waitForURL(/add-new-income/);

    await page.getByLabel("Name").fill("Monthly Salary");
    await page.getByLabel("Amount").fill("3000");
    await page.getByLabel("Type").click();
    await page.getByTitle("Regular").click();
    await page.getByLabel("Received Date").fill(today());
    await page.getByRole("button", { name: "Save" }).click();

    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Monthly Salary" })).toBeVisible();
  });

  test("empty income form is blocked by validation", async ({ page, request }) => {
    const { user, email, password } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.goto(`/user/add-new-income/${user.id}`);
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByText("Please enter a name!")).toBeVisible();
  });

  test("edit income persists the change", async ({ page, request }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedIncome(request, user.id, cookie, { name: "Original Income", amount: 500 });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.getByRole("button", { name: "Edit income" }).first().click();
    await page.waitForURL(/edit-incomes/);

    await page.getByRole("button", { name: "Edit Income" }).click();
    await page.getByLabel("Name").fill("Renamed Income");
    await page.getByRole("button", { name: "Save" }).click();

    await waitForDashboardLoad(page);
    await page.reload();
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Renamed Income" })).toBeVisible();
  });

  test("delete income removes the row without a page reload", async ({
    page,
    request,
  }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedIncome(request, user.id, cookie, { name: "Doomed Income", amount: 77 });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Doomed Income" })).toBeVisible();

    let reloaded = false;
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) reloaded = true;
    });

    await page.getByRole("button", { name: "Delete income" }).first().click();
    await expect(page.getByRole("cell", { name: "Doomed Income" })).toHaveCount(0);
    expect(reloaded, "delete must not trigger a full page navigation").toBe(false);

    await page.reload();
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Doomed Income" })).toHaveCount(0);
  });

  test("negative income amount is rejected by the API", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/income/create-income/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Negative", amount: -50, type: "regular", receivedDate: today() },
    });
    expect(res.status()).toBe(400);
  });

  test("invalid income type enum is rejected by the API", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/income/create-income/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Bad", amount: 10, type: "bogus_type", receivedDate: today() },
    });
    expect(res.status()).toBe(400);
  });

  test("malformed date is rejected by the API", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/income/create-income/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Bad date", amount: 10, type: "regular", receivedDate: "not-a-date" },
    });
    expect(res.status()).toBe(400);
  });
});
