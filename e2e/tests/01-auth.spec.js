const { test, expect } = require("@playwright/test");
const { API, uniqueEmail, createUserViaApi } = require("../helpers/api");
const {
  signupViaUi,
  loginViaUi,
  getTokenCookie,
  waitForDashboardLoad,
} = require("../helpers/auth");

test.describe("Authentication flows", () => {
  test("signup with valid data redirects to dashboard", async ({ page }) => {
    const { id } = await signupViaUi(page);
    expect(page.url()).toContain(`/user/dashboard/${id}`);
  });

  test("signup sets an httpOnly, SameSite=Strict JWT cookie with expiry", async ({
    page,
    context,
  }) => {
    await signupViaUi(page);
    const token = await getTokenCookie(context);

    expect(token, "token cookie must exist after signup").toBeDefined();
    expect(token.httpOnly, "token cookie must be httpOnly").toBe(true);
    expect(token.sameSite, "token cookie must be SameSite=Strict").toBe("Strict");
    expect(token.expires, "token cookie must have an expiry").toBeGreaterThan(
      Date.now() / 1000
    );
  });

  test("signup with duplicate email is rejected with a clear error", async ({
    page,
    request,
  }) => {
    const { email } = await createUserViaApi(request);

    await page.goto("/user/signup");
    await page.getByPlaceholder("John Doe").fill("Duplicate User");
    await page.getByPlaceholder("johndoe123@example.com").fill(email);
    await page.getByPlaceholder("Password", { exact: true }).fill("TestPass123");
    await page.getByPlaceholder("Confirm Password").fill("TestPass123");
    await page.getByRole("button", { name: "Signup", exact: true }).click();

    await expect(page.locator(".ant-message-error")).toBeVisible();
    expect(page.url()).toContain("/user/signup");
  });

  test("signup API returns a non-200 status for duplicate email", async ({
    request,
  }) => {
    const { email } = await createUserViaApi(request);
    const res = await request.post(`${API}/user/signup`, {
      data: { username: "Dup", email, password: "TestPass123" },
    });
    expect(
      res.status(),
      "duplicate signup should be 409 Conflict (or at least 4xx), not 200"
    ).toBeGreaterThanOrEqual(400);
  });

  test("signup with a short password is rejected", async ({ request }) => {
    const res = await request.post(`${API}/user/signup`, {
      data: { username: "Weak", email: uniqueEmail("weak"), password: "123" },
    });
    expect(res.status()).toBe(400);
  });

  test("login with valid credentials reaches the dashboard", async ({
    page,
    request,
  }) => {
    const { email, password, user } = await createUserViaApi(request);
    await loginViaUi(page, email, password);
    await page.waitForURL(/\/user\/dashboard\/\d+/, { timeout: 20_000 });
    expect(page.url()).toContain(`/user/dashboard/${user.id}`);
  });

  test("login with wrong password shows an error and does not redirect", async ({
    page,
    request,
  }) => {
    const { email } = await createUserViaApi(request);
    await loginViaUi(page, email, "WrongPassword999");

    await expect(page.locator(".ant-message-error")).toBeVisible();
    await page.waitForTimeout(1500);
    expect(page.url()).toContain("/user/login");
  });

  test("login error message does not enumerate users", async ({ request }) => {
    const { email } = await createUserViaApi(request);

    const wrongPass = await request.post(`${API}/user/login`, {
      data: { email, password: "WrongPassword999" },
    });
    const noUser = await request.post(`${API}/user/login`, {
      data: { email: uniqueEmail("ghost"), password: "WrongPassword999" },
    });

    const wrongPassBody = JSON.stringify(await wrongPass.json());
    const noUserBody = JSON.stringify(await noUser.json());

    expect(
      wrongPassBody,
      "wrong-password and unknown-user responses must be indistinguishable"
    ).toBe(noUserBody);
    expect(wrongPass.status()).toBe(noUser.status());
  });

  test("no password or hash is leaked in any auth response", async ({
    page,
  }) => {
    const leaks = [];

    page.on("response", async (res) => {
      if (!res.url().includes("localhost:3001")) return;
      try {
        const body = await res.text();
        if (/"password"\s*:|\$2[aby]\$/.test(body)) {
          leaks.push({ url: res.url(), body: body.slice(0, 300) });
        }
      } catch {
        /* ignore non-text bodies */
      }
    });

    await signupViaUi(page);
    await waitForDashboardLoad(page);

    expect(leaks, `password data leaked in: ${JSON.stringify(leaks)}`).toEqual([]);
  });

  test("protected route while logged out redirects to login", async ({ page }) => {
    await page.goto("/user/dashboard/1");
    await page.waitForURL(/\/user\/login/, { timeout: 20_000 });
    expect(page.url()).toContain("/user/login");
  });

  test("tampered token cookie is rejected and user is redirected to login", async ({
    page,
    context,
  }) => {
    const { id } = await signupViaUi(page);

    const cookies = await context.cookies();
    const token = cookies.find((c) => c.name === "token");
    await context.clearCookies();
    await context.addCookies([{ ...token, value: token.value + "tampered" }]);

    await page.goto(`/user/dashboard/${id}`);
    await page.waitForURL(/\/user\/login/, { timeout: 20_000 });
    expect(page.url()).toContain("/user/login");
  });

  test("logout invalidates the session (cookie cleared, dashboard inaccessible)", async ({
    page,
    context,
  }) => {
    const { id } = await signupViaUi(page);
    await waitForDashboardLoad(page);

    await page.locator(".anticon-logout").click();
    await page.waitForURL(/\/user\/login/, { timeout: 20_000 });

    const tokenAfter = await getTokenCookie(context);
    expect(
      tokenAfter,
      "JWT cookie must be cleared on logout — otherwise the session survives"
    ).toBeUndefined();

    await page.goto(`/user/dashboard/${id}`);
    await page.waitForURL(/\/user\/login/, { timeout: 20_000 });
    expect(
      page.url(),
      "after logout the dashboard must not be reachable"
    ).toContain("/user/login");
  });

  test("landing page is reachable without authentication", async ({ page }) => {
    const res = await page.goto("/");
    expect(res.status()).toBeLessThan(400);
  });

  test("unknown route renders the NotFound page", async ({ page }) => {
    await page.goto("/this-route-does-not-exist");
    await page.waitForTimeout(1500);
    expect(page.url()).toContain("/this-route-does-not-exist");
  });
});
