const { test, expect } = require("@playwright/test");
const { API, createUserViaApi, seedSaving, futureDate } = require("../helpers/api");
const { loginViaUi, waitForDashboardLoad } = require("../helpers/auth");

test.describe("Saving CRUD", () => {
  test("add saving via UI appears in the table", async ({ page, request }) => {
    const { email, password } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.getByRole("button", { name: "Add New Saving" }).click();
    await page.waitForURL(/add-new-saving/);

    await page.getByLabel("Name").fill("House Deposit");
    await page.getByLabel("Target Amount").fill("20000");
    await page.getByLabel("Deadline").fill(futureDate(180));
    await page.getByRole("button", { name: "Save" }).click();

    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "House Deposit" })).toBeVisible();
  });

  test("empty saving form is blocked by validation", async ({ page, request }) => {
    const { user, email, password } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.goto(`/user/add-new-saving/${user.id}`);
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByText("Please enter a name!")).toBeVisible();
  });

  test("edit saving persists the change", async ({ page, request }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedSaving(request, user.id, cookie, { name: "Original Goal" });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.getByRole("button", { name: "Edit saving goal" }).first().click();
    await page.waitForURL(/edit-savings/);

    await page.getByRole("button", { name: "Edit Saving" }).click();
    await page.getByLabel("Name").fill("Renamed Goal");
    await page.getByRole("button", { name: "Save" }).click();

    await waitForDashboardLoad(page);
    await page.reload();
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Renamed Goal" })).toBeVisible();
  });

  test("delete saving removes the row without a page reload", async ({
    page,
    request,
  }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);
    await seedSaving(request, user.id, cookie, { name: "Doomed Goal" });

    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Doomed Goal" })).toBeVisible();

    let reloaded = false;
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) reloaded = true;
    });

    await page.getByRole("button", { name: "Delete saving goal" }).first().click();
    await expect(page.getByRole("cell", { name: "Doomed Goal" })).toHaveCount(0);
    expect(reloaded, "delete must not trigger a full page navigation").toBe(false);

    await page.reload();
    await waitForDashboardLoad(page);
    await expect(page.getByRole("cell", { name: "Doomed Goal" })).toHaveCount(0);
  });

  test("negative target amount is rejected by the API", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/saving/create-saving/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Negative", targetAmount: -1000, deadline: futureDate(30) },
    });
    expect(res.status()).toBe(400);
  });

  test("saving goal in the past is handled sensibly", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const past = new Date();
    past.setDate(past.getDate() - 30);

    const res = await request.post(`${API}/saving/create-saving/${user.id}`, {
      headers: { Cookie: cookie },
      data: {
        name: "Past deadline",
        targetAmount: 100,
        deadline: past.toISOString().slice(0, 10),
      },
    });
    expect(
      res.status(),
      "a saving goal with a deadline in the past should be rejected as invalid input"
    ).toBe(400);
  });
});
