const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createStorage } = require("../lib/storage");

test("existing databases migrate Steam prices to an empty account inventory", t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "gamehub-storage-test-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  fs.writeFileSync(path.join(directory, "db.json"), JSON.stringify({
    users: [],
    products: [],
    orders: [],
    topups: [],
    steamKeyInventory: [{ appId: "413150", price: 1000, keys: ["legacy-key"] }]
  }));

  const storage = createStorage(directory);
  assert.deepEqual(storage.readDB().steamKeyInventory, [{ appId: "413150", price: 1000, keys: ["legacy-key"] }]);
  assert.deepEqual(storage.readDB().steamAccountInventory, [{ appId: "413150", price: 1000, accounts: [] }]);
});
