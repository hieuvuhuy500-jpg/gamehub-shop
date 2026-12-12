const assert = require("node:assert/strict");
const test = require("node:test");
const {
  decryptAccount,
  decryptSecret,
  encryptAccount,
  encryptSecret,
  getDeliveryKey,
  parseAccountEntries,
  parseSteamAccountEntries
} = require("../lib/delivery");

const env = { DELIVERY_ENCRYPTION_KEY: "ab".repeat(32) };

test("account inventory is encrypted at rest and decrypts for the buyer", () => {
  const account = { username: "buyer@example.test", password: "pass|word-123" };
  const encrypted = encryptAccount(account, env);

  assert.equal(JSON.stringify(encrypted).includes(account.password), false);
  assert.deepEqual(decryptAccount(encrypted, env), account);
  assert.throws(() => decryptAccount({ ...encrypted, ciphertext: "AA==" }, env));
});

test("inventory parser validates username/password lines", () => {
  assert.deepEqual(parseAccountEntries("user@example.test|pass|word\nsecond|secret"), [
    { username: "user@example.test", password: "pass|word" },
    { username: "second", password: "secret" }
  ]);
  assert.deepEqual(parseAccountEntries(" \n "), []);
  assert.throws(() => parseAccountEntries("invalid-line"), /line 1/i);
  assert.throws(() => getDeliveryKey({}), /32-byte/i);
});

test("Steam account importer validates and parses Gmail and Steam credentials", () => {
  const [account] = parseSteamAccountEntries(
    "buyer@gmail.com|gmail-secret|steam-user|steam-secret"
  );
  assert.deepEqual(account, {
    gmail: "buyer@gmail.com",
    gmailPassword: "gmail-secret",
    steamUsername: "steam-user",
    steamPassword: "steam-secret"
  });
  const encrypted = encryptAccount(account, env);
  assert.equal(JSON.stringify(encrypted).includes("gmail-secret"), false);
  assert.deepEqual(decryptAccount(encrypted, env), account);
  assert.throws(() => parseSteamAccountEntries("buyer@example.com|pass|steam|secret"), /Gmail.*không hợp lệ/i);
  assert.throws(() => parseSteamAccountEntries("buyer@gmail.com|pass|steam"), /định dạng/i);
  assert.throws(() => parseSteamAccountEntries(
    "buyer@gmail.com|pass|steam|secret\nBUYER@gmail.com|pass2|steam2|secret2"
  ), /Gmail bị lặp/i);
});

test("Steam key inventory is encrypted at rest and decrypts to the original code", () => {
  const code = "AAAAA-BBBBB-CCCCC";
  const encrypted = encryptSecret(code, env);

  assert.equal(JSON.stringify(encrypted).includes(code), false);
  assert.equal(decryptSecret(encrypted, env), code);
  assert.deepEqual(decryptAccount(encryptAccount({ username: "user", password: "pass" }, env), env), {
    username: "user",
    password: "pass"
  });
});
