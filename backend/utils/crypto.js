// utils/crypto.js
const crypto = require("crypto");

const SECRET = process.env.WIFI_SECRET || "change-this-key";

exports.encrypt = (text) => {
  const cipher = crypto.createCipher("aes-256-ctr", SECRET);
  return cipher.update(text, "utf8", "hex") + cipher.final("hex");
};

exports.decrypt = (hash) => {
  const decipher = crypto.createDecipher("aes-256-ctr", SECRET);
  return decipher.update(hash, "hex", "utf8") + decipher.final("utf8");
};

