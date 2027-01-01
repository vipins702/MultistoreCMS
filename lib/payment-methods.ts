import { maskSecret, MASK_PREFIX, sealSecret, openSecret } from "@/lib/secret-box";

/**
 * Helpers for the PaymentMethod rows each store keeps (one per provider).
 *
 * - `apiKey` holds the provider's secret key, encrypted.
 * - `publicKey` holds the provider's public key id (safe to show buyers).
 * - `config` is a JSON object for extra settings. Any field whose name ends
 *   in "Secret" (for example `webhookSecret`) is encrypted too.
 */
export const KNOWN_PROVIDERS = ["cod", "stripe", "razorpay", "whatsapp"] as const;

type StoredMethod = {
    provider: string;
    isEnabled: boolean;
    apiKey: string | null;
    publicKey: string | null;
    config: string | null;
    [key: string]: any;
};

const isSecretField = (name: string) => /secret$/i.test(name);
const isMasked = (value: unknown) => typeof value === "string" && value.startsWith(MASK_PREFIX);

export function parseConfig(config: string | null | undefined): Record<string, any> {
    if (!config) return {};
    try {
        const parsed = JSON.parse(config);
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

/** Read a config with its secret fields decrypted. Server-side only. */
export function readConfigWithSecrets(config: string | null | undefined): Record<string, any> {
    const parsed = parseConfig(config);
    for (const [k, v] of Object.entries(parsed)) {
        if (isSecretField(k) && typeof v === "string") parsed[k] = openSecret(v);
    }
    return parsed;
}

/** Shape a stored row for the admin UI: secrets are replaced by a masked hint. */
export function toAdminView(method: StoredMethod) {
    const config = parseConfig(method.config);
    for (const [k, v] of Object.entries(config)) {
        if (isSecretField(k)) config[k] = typeof v === "string" && v ? maskSecret(v) : "";
    }
    return {
        id: method.id,
        provider: method.provider,
        isEnabled: method.isEnabled,
        publicKey: method.publicKey || "",
        apiKey: maskSecret(method.apiKey),
        hasApiKey: Boolean(method.apiKey),
        config: JSON.stringify(config),
    };
}

/**
 * Merge what the admin sent with what is stored. Blank or masked secrets keep
 * the stored value; new secrets are encrypted.
 */
export function prepareForSave(incoming: any, existing: StoredMethod | undefined) {
    let apiKey: string | null = existing?.apiKey ?? null;
    if (typeof incoming.apiKey === "string" && incoming.apiKey.trim() && !isMasked(incoming.apiKey)) {
        apiKey = sealSecret(incoming.apiKey.trim());
    }

    const existingConfig = parseConfig(existing?.config);
    const incomingConfig =
        typeof incoming.config === "string" ? parseConfig(incoming.config) : incoming.config && typeof incoming.config === "object" ? incoming.config : {};
    const merged: Record<string, any> = { ...existingConfig };
    for (const [k, v] of Object.entries(incomingConfig)) {
        if (isSecretField(k)) {
            if (typeof v === "string" && v.trim() && !isMasked(v)) merged[k] = sealSecret(v.trim());
        } else {
            merged[k] = v;
        }
    }

    return {
        isEnabled: Boolean(incoming.isEnabled),
        apiKey,
        publicKey: typeof incoming.publicKey === "string" ? incoming.publicKey.trim() || null : existing?.publicKey ?? null,
        config: Object.keys(merged).length ? JSON.stringify(merged) : null,
    };
}
