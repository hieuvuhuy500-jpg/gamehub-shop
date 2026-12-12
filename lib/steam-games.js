const STEAM_GAMES = [
  { appId: "413150", title: "Stardew Valley" },
  { appId: "570", title: "Dota 2" },
  { appId: "730", title: "Counter-Strike 2" },
  { appId: "578080", title: "PUBG: BATTLEGROUNDS" },
  { appId: "1245620", title: "ELDEN RING" },
  { appId: "1091500", title: "Cyberpunk 2077" },
  { appId: "1086940", title: "Baldur's Gate 3" },
  { appId: "990080", title: "Hogwarts Legacy" },
  { appId: "1174180", title: "Red Dead Redemption 2" },
  { appId: "105600", title: "Terraria" },
  { appId: "2358720", title: "Black Myth: Wukong" },
  { appId: "1623730", title: "Palworld" },
  { appId: "292030", title: "The Witcher 3: Wild Hunt" },
  { appId: "553850", title: "HELLDIVERS 2" },
  { appId: "1172470", title: "Apex Legends" },
  { appId: "252490", title: "Rust" },
  { appId: "359550", title: "Tom Clancy's Rainbow Six Siege" },
  { appId: "230410", title: "Warframe" },
  { appId: "1222670", title: "The Sims 4" },
  { appId: "1145360", title: "Hades" },
  { appId: "367520", title: "Hollow Knight" },
  { appId: "582010", title: "Monster Hunter: World" },
  { appId: "1593500", title: "God of War" },
  { appId: "550", title: "Left 4 Dead 2" },
  { appId: "440", title: "Team Fortress 2" },
  { appId: "945360", title: "Among Us" },
  { appId: "264710", title: "Subnautica" },
  { appId: "275850", title: "No Man's Sky" },
  { appId: "1172620", title: "Sea of Thieves" },
  { appId: "1966720", title: "Lethal Company" },
  { appId: "2694490", title: "Path of Exile 2" },
  { appId: "2767030", title: "Marvel Rivals" }
];

function getSteamGame(appId) {
  return STEAM_GAMES.find(game => game.appId === String(appId));
}

function parseSteamKeyEntries(value) {
  const keys = typeof value === "string"
    ? value.split(/\r?\n/).map(key => key.trim()).filter(Boolean)
    : [];
  if (!keys.length || keys.length > 100 || keys.some(key => key.length < 8 || key.length > 200)) {
    throw new Error("Nhập từ 1 đến 100 key hợp lệ, mỗi dòng một key dài 8–200 ký tự.");
  }
  if (new Set(keys.map(key => key.toUpperCase())).size !== keys.length) {
    throw new Error("Danh sách có key bị lặp. Hãy loại bỏ mã trùng rồi thử lại.");
  }
  return keys;
}

function parseSteamPrice(value) {
  const price = Number(value);
  if (!Number.isSafeInteger(price) || price < 1000 || price > 50000000) {
    throw new Error("Giá phải là số nguyên từ 1.000₫ đến 50.000.000₫.");
  }
  return price;
}

module.exports = { STEAM_GAMES, getSteamGame, parseSteamKeyEntries, parseSteamPrice };
