import assert from "node:assert/strict";
import { test } from "node:test";
import { requestOwnerEmailChange } from "../lib/owner-email.ts";
import { enabledOwnerSlug } from "../lib/profile-owners.ts";

const account = { email: "old@example.org", adminEmail: "admin@example.org" };
const next = "new@example.org";
const verified = async () => true;
const unexpected = async () => assert.fail("unexpected call");

function input(email = next, password = "test-only-password") {
  const form = new FormData();
  form.set("newEmail", email);
  form.set("currentPassword", password);
  return form;
}

test("only an enabled profile binding grants access, not the configured seed email", () => {
  const config = "cafe=old@example.org";
  assert.equal(enabledOwnerSlug("cafe", config), "cafe");
  assert.equal(enabledOwnerSlug("old@example.org", config), null);
  assert.equal(enabledOwnerSlug(undefined, config), null);
  assert.equal(enabledOwnerSlug("cafe", ""), null);
  assert.equal(enabledOwnerSlug("different", config), null);
});

test("empty, invalid, unchanged and admin addresses cause no auth calls", async () => {
  for (const value of ["", "x", "a b@example.org", "x".repeat(255) + "@e.co", " OLD@Example.org ", "Admin@example.org"]) {
    const result = await requestOwnerEmailChange(input(value), account, unexpected, unexpected);
    assert.equal(result.status, "error");
  }
});

test("missing or incorrect current password cannot request verification", async () => {
  for (const password of ["", "bad-password"]) {
    const result = await requestOwnerEmailChange(input(next, password), account, async () => false, unexpected);
    assert.match(result.message, /Kata sandi/);
    if (password) assert.doesNotMatch(JSON.stringify(result), /bad-password/);
  }
});

test("a pending address is normalized but never described as active", async () => {
  const calls = [];
  const form = input("  NEW@EXAMPLE.ORG  ");
  form.set("userId", "another-user");
  form.set("username", account.adminEmail);
  const result = await requestOwnerEmailChange(form, account, async (password) => {
    assert.equal(password, "test-only-password");
    calls.push("reauth");
    return true;
  }, async (email) => {
    calls.push(email);
    return { data: { user: { email: account.email, new_email: email } }, error: null };
  });
  assert.deepEqual(calls, ["reauth", next]);
  assert.equal(result.status, "pending");
  assert.equal(result.email, next);
  assert.doesNotMatch(JSON.stringify(result), /test-only-password/);
});

test("only Auth's returned active address can signal completion", async () => {
  for (const [user, status] of [[{ email: next }, "done"], [{ email: account.email }, "error"], [null, "error"]]) {
    const result = await requestOwnerEmailChange(input(), account, verified, async () => ({ data: { user }, error: null }));
    assert.equal(result.status, status);
  }
});

test("delivery limits, collisions, SMTP restrictions and failures do not report success", async () => {
  for (const [error, message] of [
    [{ status: 429 }, /Terlalu banyak/],
    [{ code: "email_exists" }, /tidak tersedia/],
    [{ code: "email_address_not_authorized" }, /admin NEMU/],
    [{ status: 500, message: "private" }, /Coba lagi/],
  ]) {
    const result = await requestOwnerEmailChange(input(), account, verified, async () => ({ data: { user: null }, error }));
    assert.equal(result.status, "error");
    assert.match(result.message, message);
    assert.doesNotMatch(result.message, /private/);
  }
});
