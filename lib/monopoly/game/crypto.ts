import * as crypto from "crypto";

export function hashKey(key: string): string {
  return crypto.createHash("sha256").update(key).digest("hex");
}

function getServerKey(): string {
  const key = process.env.MONOPOLY_SERVER_KEY;
  if (!key) {
    throw new Error("MONOPOLY_SERVER_KEY environment variable is required");
  }
  return key;
}

const PBKDF2_ITERATIONS = 100000;
const PBKDF2_SALT = "monopoly-game-v1";

function deriveKey(key: string, salt: string = PBKDF2_SALT): Buffer {
  return crypto.pbkdf2Sync(key, salt, PBKDF2_ITERATIONS, 32, "sha256");
}

export function enc(text: string): string {
  if (!text) return "";
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", deriveKey(getServerKey()), iv);
  return iv.toString("hex") + ":" + cipher.update(text, "utf8", "hex") + cipher.final("hex");
}

export function dec(data: string): string {
  if (!data) return "";
  // Encrypted format is "iv:ciphertext" where iv is 32 hex chars
  // Check if it looks like encrypted data (32 hex chars, colon, more hex)
  const match = data.match(/^([0-9a-f]{32}):([0-9a-f]+)$/i);
  if (!match) return data; // Not encrypted, return as-is
  try {
    const [, iv, text] = match;
    const decipher = crypto.createDecipheriv("aes-256-cbc", deriveKey(getServerKey()), Buffer.from(iv, "hex"));
    return decipher.update(text, "hex", "utf8") + decipher.final("utf8");
  } catch {
    return data; // Decryption failed, return original
  }
}

export function encrypt(text: string, key: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", deriveKey(key, "user-key-salt"), iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

export function decrypt(encrypted: string, key: string): string {
  try {
    const [ivHex, encryptedText] = encrypted.split(":");
    if (!ivHex || !encryptedText) return "";
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", deriveKey(key, "user-key-salt"), iv);
    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch {
    return "";
  }
}
