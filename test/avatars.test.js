const assert = require("node:assert/strict");
const test = require("node:test");
const { ADMIN_AVATAR, CUSTOMER_AVATARS, randomCustomerAvatar } = require("../lib/avatars");

test("customer avatar selection only returns one of the six configured images", () => {
  assert.equal(CUSTOMER_AVATARS.length, 6);
  assert.equal(new Set(CUSTOMER_AVATARS).size, 6);

  for (let attempt = 0; attempt < 100; attempt += 1) {
    assert.ok(CUSTOMER_AVATARS.includes(randomCustomerAvatar()));
  }

  assert.ok(!CUSTOMER_AVATARS.includes(ADMIN_AVATAR));
});
