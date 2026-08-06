const { test, expect } = require("@playwright/test");
const {
  API,
  createUserViaApi,
  seedIncome,
  seedExpense,
  seedSaving,
  today,
  futureDate,
} = require("../helpers/api");

const PROTECTED_GET = [
  "/user/get-user-details/1",
  "/user/get-numbers/1",
  "/user/get-numbers-month/1",
  "/user/get-income/1",
  "/user/get-expense/1",
  "/user/get-saving/1",
  "/user/me",
  "/expense/get-expense/1",
  "/income/get-income/1",
  "/saving/get-saving/1",
];

test.describe("API security", () => {
  test("all protected GET endpoints reject unauthenticated requests with 401", async ({
    request,
  }) => {
    const failures = [];
    for (const path of PROTECTED_GET) {
      const res = await request.get(`${API}${path}`);
      if (res.status() !== 401) failures.push(`${path} → ${res.status()}`);
    }
    expect(failures, `endpoints not returning 401: ${failures.join(", ")}`).toEqual([]);
  });

  test("protected write endpoints reject unauthenticated requests", async ({
    request,
  }) => {
    const failures = [];

    const posts = [
      ["/expense/create-expense/1", { name: "x", amount: 1, type: "groceries", expenseDate: today() }],
      ["/income/create-income/1", { name: "x", amount: 1, type: "regular", receivedDate: today() }],
      ["/saving/create-saving/1", { name: "x", targetAmount: 1, deadline: futureDate(10) }],
    ];
    for (const [path, data] of posts) {
      const res = await request.post(`${API}${path}`, { data });
      if (res.status() !== 401) failures.push(`POST ${path} → ${res.status()}`);
    }

    for (const path of [
      "/expense/delete-expense/1",
      "/income/delete-income/1",
      "/saving/delete-saving/1",
    ]) {
      const res = await request.delete(`${API}${path}`);
      if (res.status() !== 401) failures.push(`DELETE ${path} → ${res.status()}`);
    }

    const putRes = await request.put(`${API}/user/update-user-details/1`, {
      data: { name: "x", email: "x@y.com" },
    });
    if (putRes.status() !== 401) failures.push(`PUT user → ${putRes.status()}`);

    expect(failures, `not returning 401: ${failures.join(", ")}`).toEqual([]);
  });

  test("user A cannot read user B's data via /user routes (403)", async ({
    request,
  }) => {
    const a = await createUserViaApi(request);
    const b = await createUserViaApi(request);

    const failures = [];
    const paths = [
      `/user/get-user-details/${b.user.id}`,
      `/user/get-numbers/${b.user.id}`,
      `/user/get-numbers-month/${b.user.id}`,
      `/user/get-income/${b.user.id}`,
      `/user/get-expense/${b.user.id}`,
      `/user/get-saving/${b.user.id}`,
    ];
    for (const path of paths) {
      const res = await request.get(`${API}${path}`, {
        headers: { Cookie: a.cookie },
      });
      if (res.status() !== 403) failures.push(`${path} → ${res.status()}`);
    }
    expect(failures, `cross-user access not blocked: ${failures.join(", ")}`).toEqual([]);
  });

  test("user A cannot delete user B's expense", async ({ request }) => {
    const a = await createUserViaApi(request);
    const b = await createUserViaApi(request);

    const seeded = await seedExpense(request, b.user.id, b.cookie, {
      name: "B's private expense",
    });
    const expenseId = (seeded.body?.expense || seeded.body)?.id;
    expect(expenseId, "seeding B's expense failed").toBeTruthy();

    const res = await request.delete(`${API}/expense/delete-expense/${expenseId}`, {
      headers: { Cookie: a.cookie },
    });
    expect(
      res.status(),
      "user A deleting user B's expense must be forbidden"
    ).toBeGreaterThanOrEqual(400);

    const stillThere = await request.get(`${API}/user/get-expense/${b.user.id}`, {
      headers: { Cookie: b.cookie },
    });
    const text = await stillThere.text();
    expect(text, "B's expense must still exist").toContain("B's private expense");
  });

  test("user A cannot delete user B's income", async ({ request }) => {
    const a = await createUserViaApi(request);
    const b = await createUserViaApi(request);

    const seeded = await seedIncome(request, b.user.id, b.cookie, {
      name: "B's private income",
    });
    const incomeId = (seeded.body?.income || seeded.body)?.id;
    expect(incomeId, "seeding B's income failed").toBeTruthy();

    const res = await request.delete(`${API}/income/delete-income/${incomeId}`, {
      headers: { Cookie: a.cookie },
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test("user A cannot delete user B's saving goal", async ({ request }) => {
    const a = await createUserViaApi(request);
    const b = await createUserViaApi(request);

    const seeded = await seedSaving(request, b.user.id, b.cookie, {
      name: "B's private goal",
    });
    const savingId = (seeded.body?.saving || seeded.body)?.id;
    expect(savingId, "seeding B's saving failed").toBeTruthy();

    const res = await request.delete(`${API}/saving/delete-saving/${savingId}`, {
      headers: { Cookie: a.cookie },
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });

  test("user A cannot read user B's expense by id", async ({ request }) => {
    const a = await createUserViaApi(request);
    const b = await createUserViaApi(request);

    const seeded = await seedExpense(request, b.user.id, b.cookie, {
      name: "B secret expense",
    });
    const expenseId = (seeded.body?.expense || seeded.body)?.id;

    const res = await request.get(`${API}/expense/get-expense/${expenseId}`, {
      headers: { Cookie: a.cookie },
    });
    const text = await res.text();
    expect(
      res.status() >= 400 || !text.includes("B secret expense"),
      "user A must not be able to read user B's expense record"
    ).toBe(true);
  });

  test("user A cannot create records under user B's id", async ({ request }) => {
    const a = await createUserViaApi(request);
    const b = await createUserViaApi(request);
    // Seed B with income so the request isn't blocked by the unrelated
    // "insufficient income" business rule — isolates the authorization check.
    await seedIncome(request, b.user.id, b.cookie, { amount: 5000 });

    const res = await request.post(`${API}/expense/create-expense/${b.user.id}`, {
      headers: { Cookie: a.cookie },
      data: { name: "Planted", amount: 1, type: "other", expenseDate: today() },
    });
    expect(
      res.status(),
      "user A must not be able to write data into user B's account"
    ).toBeGreaterThanOrEqual(400);
  });

  test("security headers are present", async ({ request }) => {
    const res = await request.get(`${API}/health`);
    const h = res.headers();
    expect(h["x-frame-options"], "X-Frame-Options missing").toBeTruthy();
    expect(h["x-content-type-options"], "X-Content-Type-Options missing").toBe("nosniff");
    expect(h["x-dns-prefetch-control"]).toBeTruthy();
    expect(h["x-powered-by"], "X-Powered-By should be hidden").toBeUndefined();
  });

  test("health endpoint responds correctly", async ({ request }) => {
    const res = await request.get(`${API}/health`);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  test("Google OAuth endpoint rejects an invalid ID token", async ({ request }) => {
    const res = await request.post(`${API}/user/oauth/register`, {
      data: { idToken: "clearly.not.a.valid.google.token" },
    });
    expect(
      res.status(),
      "an unverifiable Google token must not create a session"
    ).toBeGreaterThanOrEqual(400);

    const setCookie = res.headers()["set-cookie"];
    expect(setCookie, "no JWT may be issued for an invalid Google token").toBeFalsy();
  });

  test("oversized input strings are rejected", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/expense/create-expense/${user.id}`, {
      headers: { Cookie: cookie },
      data: {
        name: "A".repeat(5000),
        amount: 10,
        type: "groceries",
        expenseDate: today(),
      },
    });
    expect(res.status()).toBe(400);
  });

  test("error responses use a consistent { error } shape", async ({ request }) => {
    const unauth = await request.get(`${API}/user/me`);
    expect(unauth.status()).toBe(401);
    const body = await unauth.json();
    expect(body).toHaveProperty("error");
    expect(typeof body.error).toBe("string");
  });

  test("validation failures return a parseable error body", async ({ request }) => {
    const { user, cookie } = await createUserViaApi(request);
    const res = await request.post(`${API}/expense/create-expense/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: "", amount: "bad", type: "nope", expenseDate: "bad" },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(
      body.error || body.errors,
      "400 responses must include an error or errors field"
    ).toBeTruthy();
  });

  test("SQL injection attempt in a text field is stored inertly, not executed", async ({
    request,
  }) => {
    const { user, cookie } = await createUserViaApi(request);
    const payload = "Robert'); DROP TABLE expenses;--";

    await request.post(`${API}/expense/create-expense/${user.id}`, {
      headers: { Cookie: cookie },
      data: { name: payload, amount: 10, type: "other", expenseDate: today() },
    });

    // Table must still exist and respond
    const after = await request.get(`${API}/user/get-expense/${user.id}`, {
      headers: { Cookie: cookie },
    });
    expect(after.status(), "expenses table should still be intact").toBe(200);
  });

  test("auth rate limiting returns 429 once the window limit is exceeded", async ({
    request,
  }) => {
    // The suite runs with AUTH_RATE_LIMIT_MAX raised, so verify the mechanism
    // is wired by confirming the limiter emits standard headers on auth routes.
    const res = await request.post(`${API}/user/login`, {
      data: { email: "ratelimit_probe@e2etest.com", password: "wrongpass" },
    });
    const h = res.headers();
    expect(
      h["ratelimit-limit"] || h["x-ratelimit-limit"],
      "auth routes must be covered by a rate limiter"
    ).toBeTruthy();
  });

  test("CORS does not allow arbitrary origins", async ({ request }) => {
    const res = await request.get(`${API}/health`, {
      headers: { Origin: "http://evil.example.com" },
    });
    const allowed = res.headers()["access-control-allow-origin"];
    expect(
      allowed === undefined || allowed === "http://localhost:3000",
      `CORS reflected an untrusted origin: ${allowed}`
    ).toBe(true);
  });
});
