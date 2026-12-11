import assert from "node:assert/strict";
import { test } from "node:test";
import { clientIp, rateLimit, resetRateLimits, serverError } from "../lib/api-guard.ts";

test("rate limit allows the limit, then blocks until the window ends", () => {
  resetRateLimits();
  const start = 1_000_000;
  for (let i = 0; i < 3; i += 1) assert.equal(rateLimit("k", 3, 60_000, start), 0);
  assert.equal(rateLimit("k", 3, 60_000, start + 1_000), 59);
  assert.equal(rateLimit("other", 3, 60_000, start + 1_000), 0);
  assert.equal(rateLimit("k", 3, 60_000, start + 60_000), 0);
});

test("client IP uses the first forwarded address", () => {
  const request = new Request("https://x.test", { headers: { "x-forwarded-for": "1.2.3.4, 10.0.0.1" } });
  assert.equal(clientIp(request), "1.2.3.4");
  assert.equal(clientIp(new Request("https://x.test")), "unknown");
});

test("server errors hide database details", async () => {
  const original = console.error;
  console.error = () => {};
  try {
    const response = serverError(new Error('relation "profiles" does not exist'), "Unable to load profile", "t");
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: "Unable to load profile" });
  } finally {
    console.error = original;
  }
});

test("auth outage keeps its own retry message", async () => {
  const error = new Error("Layanan login sedang tidak tersedia.");
  error.name = "AuthServiceUnavailableError";
  const response = serverError(error, "fallback", "t");
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "Layanan login sedang tidak tersedia.");
});
