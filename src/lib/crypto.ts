import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const PREFIX = "enc_v1:";

function getEncryptionKey(): Buffer {
  const secret =
    process.env.TOKEN_ENCRYPTION_KEY ||
    process.env.META_APP_SECRET ||
    process.env.INGEST_SINGING_KEY ||
    "nexareach-default-dev-encryption-key-change-in-prod";
  return crypto.createHash("sha256").update(secret).digest();
}

/**
 * Encrypts sensitive provider access tokens before storing them in PostgreSQL.
 */
export function encryptToken(plainText: string | null | undefined): string | null {
  if (!plainText) return null;
  if (plainText.startsWith(PREFIX)) return plainText;

  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${PREFIX}${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Decrypts a stored provider access token for server-side API calls.
 * Falls back gracefully if an older plaintext token is encountered.
 */
export function decryptToken(storedValue: string | null | undefined): string | null {
  if (!storedValue) return null;
  if (!storedValue.startsWith(PREFIX)) return storedValue;

  try {
    const raw = storedValue.slice(PREFIX.length);
    const [ivHex, tagHex, dataHex] = raw.split(":");
    if (!ivHex || !tagHex || !dataHex) return null;

    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, "hex"));
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

/**
 * Masks an access token for safe UI / API metadata display.
 */
export function maskToken(storedValue: string | null | undefined): string | null {
  const token = decryptToken(storedValue);
  if (!token) return null;
  if (token.length <= 10) return "••••••••";
  return `${token.slice(0, 6)}••••••${token.slice(-4)}`;
}
