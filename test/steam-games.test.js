const assert = require("node:assert/strict");
const test = require("node:test");
const {
  STEAM_GAMES,
  getSteamGame,
  parseSteamKeyEntries,
  parseSteamPrice
} = require("../lib/steam-games");

test("Steam catalog resolves only listed games", () => {
  assert.equal(STEAM_GAMES.length, 32);
  assert.equal(getSteamGame("413150").title, "Stardew Valley");
  assert.equal(getSteamGame("999999"), undefined);
});

test("Steam key importer trims entries and rejects invalid or duplicate codes", () => {
  assert.deepEqual(parseSteamKeyEntries(" AAAAA-BBBBB-CCCCC \nDDDDD-EEEEE-FFFFF"), [
    "AAAAA-BBBBB-CCCCC",
    "DDDDD-EEEEE-FFFFF"
  ]);
  assert.throws(() => parseSteamKeyEntries("short"), /8–200/i);
  assert.throws(() => parseSteamKeyEntries("AAAAA-BBBBB-CCCCC\naaaaa-bbbbb-ccccc"), /lặp/i);
});

test("Admin price parser accepts valid VND values and rejects unsafe amounts", () => {
  assert.equal(parseSteamPrice("165000"), 165000);
  assert.throws(() => parseSteamPrice(""), /1.000₫/);
  assert.throws(() => parseSteamPrice("999"), /1.000₫/);
  assert.throws(() => parseSteamPrice("50000001"), /50.000.000₫/);
  assert.throws(() => parseSteamPrice("1000.5"), /số nguyên/i);
});
