const crypto = require("node:crypto");

function getDeliveryKey(env = process.env) {
  const value = String(env.DELIVERY_ENCRYPTION_KEY || "").trim();
  if (!/^[a-f0-9]{64}$/i.test(value)) {
    throw new Error("DELIVERY_ENCRYPTION_KEY must be a 32-byte hexadecimal key.");
  }
  return Buffer.from(value, "hex");
}

function parseAccountEntries(value) {
  if (typeof value !== "string" || !value.trim()) return [];
  const lines = value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length > 100) throw new Error("Add no more than 100 accounts at a time.");
  return lines.map((line, index) => {
    const separator = line.indexOf("|");
    if (separator <= 0 || separator === line.length - 1) {
      throw new Error(`Account line ${index + 1} must use username|password format.`);
    }
    const username = line.slice(0, separator).trim();
    const password = line.slice(separator + 1).trim();
    if (!username || username.length > 254 || !password || password.length > 512) {
      throw new Error(`Account line ${index + 1} has invalid username or password length.`);
    }
    return { username, password };
  });
}

function parseSteamAccountEntries(value) {
  const lines = typeof value === "string"
    ? value.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
    : [];
  if (!lines.length || lines.length > 100) {
    throw new Error("Nhập từ 1 đến 100 tài khoản, mỗi dòng một bộ Gmail và Steam.");
  }
  const accounts = lines.map((line, index) => {
    const fields = line.split("|").map(field => field.trim());
    if (fields.length !== 4) {
      throw new Error(`Tài khoản dòng ${index + 1} phải theo định dạng gmail|mật khẩu Gmail|tài khoản Steam|mật khẩu Steam.`);
    }
    const [gmail, gmailPassword, steamUsername, steamPassword] = fields;
    if (!/^[^\s@]+@gmail\.com$/i.test(gmail) || gmail.length > 254) {
      throw new Error(`Gmail dòng ${index + 1} không hợp lệ.`);
    }
    if (!gmailPassword || gmailPassword.length > 512 ||
      !steamUsername || steamUsername.length > 254 ||
      !steamPassword || steamPassword.length > 512) {
      throw new Error(`Thông tin tài khoản dòng ${index + 1} không hợp lệ.`);
    }
    return { gmail, gmailPassword, steamUsername, steamPassword };
  });
  if (new Set(accounts.map(account => account.gmail.toLowerCase())).size !== accounts.length) {
    throw new Error("Danh sách có Gmail bị lặp. Hãy loại bỏ tài khoản trùng rồi thử lại.");
  }
  return accounts;
}

function encryptSecret(value, env = process.env) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getDeliveryKey(env), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final()
  ]);
  return {
    iv: iv.toString("base64"),
    ciphertext: ciphertext.toString("base64"),
    tag: cipher.getAuthTag().toString("base64")
  };
}

function decryptSecret(encrypted, env = process.env) {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getDeliveryKey(env),
    Buffer.from(encrypted.iv, "base64")
  );
  decipher.setAuthTag(Buffer.from(encrypted.tag, "base64"));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, "base64")),
    decipher.final()
  ]).toString("utf8");
  return JSON.parse(plaintext);
}

const encryptAccount = (account, env = process.env) => encryptSecret(account, env);
const decryptAccount = (encrypted, env = process.env) => decryptSecret(encrypted, env);

module.exports = {
  decryptAccount,
  decryptSecret,
  encryptAccount,
  encryptSecret,
  getDeliveryKey,
  parseAccountEntries,
  parseSteamAccountEntries
};
