import crypto from "crypto";

/**
 * Encrypts sellers' payment gateway secrets before they are stored.
 *
 * Uses AES-256-GCM with a key derived from the PAYMENT_KEYS_ENCRYPTION_KEY
 * environment variable. Set it once in Vercel (a long random string) and
 * never change it, or saved keys can no longer be read.
 *
 * Values written before encryption existed are plain text; `openSecret`
 * returns them unchanged so old stores keep working until the seller
 * saves their keys again.
 */
const PREFIX = "enc:v1:";

function getKey(): Buffer | null {
    const raw = process.env.PAYMENT_KEYS_ENCRYPTION_KEY;
    if (!raw) return null;
    return crypto.createHash("sha256").update(raw).digest();
}

export function isEncryptionConfigured(): boolean {
    return getKey() !== null;
}

export function isSealed(value: string | null | undefined): boolean {
    return typeof value === "string" && value.startsWith(PREFIX);
}

export function sealSecret(plain: string): string {
    const key = getKey();
    if (!key) {
        throw new Error("PAYMENT_KEYS_ENCRYPTION_KEY is not set, so payment keys cannot be saved securely.");
    }
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
    const tag = cipher.getAuthTag();
    return PREFIX + Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function openSecret(stored: string | null | undefined): string | null {
    if (!stored) return null;
    if (!isSealed(stored)) return stored; // legacy plain-text value
    const key = getKey();
    if (!key) throw new Error("PAYMENT_KEYS_ENCRYPTION_KEY is not set, so saved payment keys cannot be read.");
    const data = Buffer.from(stored.slice(PREFIX.length), "base64");
    const iv = data.subarray(0, 12);
    const tag = data.subarray(12, 28);
    const encrypted = data.subarray(28);
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

/** A short hint like "••••3f9a" so sellers can tell a key is saved without seeing it. */
export function maskSecret(stored: string | null | undefined): string {
    if (!stored) return "";
    try {
        const plain = openSecret(stored) || "";
        return plain.length > 4 ? `••••${plain.slice(-4)}` : "••••";
    } catch {
        return "••••";
    }
}

export const MASK_PREFIX = "••••";
