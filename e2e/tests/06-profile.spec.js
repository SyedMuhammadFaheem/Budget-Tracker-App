const { test, expect } = require("@playwright/test");
const { API, createUserViaApi } = require("../helpers/api");
const { loginViaUi, waitForDashboardLoad } = require("../helpers/auth");

test.describe("Profile editing", () => {
  test("profile form exposes only Name and Email (no role, no password)", async ({
    page,
    request,
  }) => {
    const { user, email, password } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.goto(`/user/edit-user-profile/${user.id}`);
    await expect(page.getByLabel("Name")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();

    await expect(
      page.getByLabel("Role"),
      "a Role field would be a privilege-escalation vector"
    ).toHaveCount(0);
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
  });

  test("updating the name persists", async ({ page, request }) => {
    const { user, email, password } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await waitForDashboardLoad(page);

    await page.goto(`/user/edit-user-profile/${user.id}`);
    await page.getByRole("button", { name: "Edit Profile" }).click();
    await page.getByLabel("Name").fill("Updated Name");
    await page.getByRole("button", { name: "Save" }).click();

    await waitForDashboardLoad(page);
    await page.goto(`/user/edit-user-profile/${user.id}`);
    await expect(page.getByLabel("Name")).toHaveValue("Updated Name");
  });

  test("role cannot be escalated via the update API (mass assignment)", async ({
    request,
  }) => {
    const { user, cookie } = await createUserViaApi(request);

    await request.put(`${API}/user/update-user-details/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Hacker", email: user.email, role: "admin" },
    });

    const after = await request.get(`${API}/user/get-user-details/${user.id}`, {
      headers: { Cookie: cookie },
    });
    const body = await after.json();
    const roleAfter = (body.user || body).role;

    expect(roleAfter, "role must not be settable through the update endpoint").not.toBe(
      "admin"
    );
  });

  test("password cannot be overwritten via the update API", async ({ request }) => {
    const { user, cookie, email, password } = await createUserViaApi(request);

    await request.put(`${API}/user/update-user-details/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Still Me", email, password: "InjectedPassword999" },
    });

    const oldStillWorks = await request.post(`${API}/user/login`, {
      data: { email, password },
    });
    expect(
      oldStillWorks.status(),
      "the original password must still work — update must not accept a password field"
    ).toBe(200);
  });

  test("get-user-details never returns the password hash", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.get(`${API}/user/get-user-details/${user.id}`, {
      headers: { Cookie: cookie },
    });
    const text = await res.text();
    expect(text).not.toMatch(/"password"\s*:/);
    expect(text).not.toMatch(/\$2[aby]\$/);
  });

  test("invalid email format is rejected on profile update", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.put(`${API}/user/update-user-details/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "Test", email: "not-an-email" },
    });
    expect(res.status()).toBe(400);
  });
});
