const API = "http://localhost:3001";

let counter = 0;
const uniqueEmail = (prefix = "user") =>
  `${prefix}_${Date.now()}_${counter++}@e2etest.com`;

/**
 * Creates a user directly via the API and returns { user, cookie, email, password }.
 * `cookie` is the raw Set-Cookie token string, usable as a Cookie header.
 */
async function createUserViaApi(request, overrides = {}) {
  const email = overrides.email || uniqueEmail();
  const password = overrides.password || "TestPass123";
  const username = overrides.username || "E2E Test User";

  const res = await request.post(`${API}/user/signup`, {
    data: { username, email, password },
  });

  if (!res.ok()) {
    throw new Error(
      `Signup failed (${res.status()}): ${await res.text()}`
    );
  }

  const body = await res.json();
  const setCookie = res.headers()["set-cookie"] || "";
  const token = setCookie.split(";")[0];

  return { user: body.user, cookie: token, email, password };
}

/** Logs in an existing user and returns the raw cookie string. */
async function loginViaApi(request, email, password) {
  const res = await request.post(`${API}/user/login`, {
    data: { email, password },
  });
  const setCookie = res.headers()["set-cookie"] || "";
  return { status: res.status(), body: await res.json(), cookie: setCookie.split(";")[0] };
}

/** Seeds an income record for a user. */
async function seedIncome(request, userId, cookie, data = {}) {
  const res = await request.post(`${API}/income/create-income/${userId}`, {
    headers: { Cookie: cookie },
    data: {
      name: data.name || "Salary",
      amount: data.amount ?? 1000,
      type: data.type || "regular",
      receivedDate: data.receivedDate || today(),
    },
  });
  return { status: res.status(), body: await res.json().catch(() => null) };
}

/**
 * Seeds an expense record for a user.
 * The API enforces "expense cannot exceed total income", so unless the caller
 * opts out with `skipIncome`, we first seed enough income to cover it.
 */
async function seedExpense(request, userId, cookie, data = {}) {
  if (!data.skipIncome) {
    await seedIncome(request, userId, cookie, {
      name: "Seed Income",
      amount: (data.amount ?? 300) * 10 + 1000,
    });
  }
  const res = await request.post(`${API}/expense/create-expense/${userId}`, {
    headers: { Cookie: cookie },
    data: {
      name: data.name || "Groceries",
      amount: data.amount ?? 300,
      type: data.type || "groceries",
      expenseDate: data.expenseDate || today(),
    },
  });
  return { status: res.status(), body: await res.json().catch(() => null) };
}

/** Seeds a saving goal for a user. */
async function seedSaving(request, userId, cookie, data = {}) {
  const res = await request.post(`${API}/saving/create-saving/${userId}`, {
    headers: { Cookie: cookie },
    data: {
      name: data.name || "Vacation Fund",
      targetAmount: data.targetAmount ?? 5000,
      deadline: data.deadline || futureDate(90),
    },
  });
  return { status: res.status(), body: await res.json().catch(() => null) };
}

/** YYYY-MM-DD for today. */
function today() {
  return new Date().toISOString().slice(0, 10);
}

/** YYYY-MM-DD n days in the future. */
function futureDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

module.exports = {
  API,
  uniqueEmail,
  createUserViaApi,
  loginViaApi,
  seedIncome,
  seedExpense,
  seedSaving,
  today,
  futureDate,
};
