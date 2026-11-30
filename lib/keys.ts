import { createHmac, randomBytes } from "node:crypto";

export const API_KEY_SCOPES = ["echo:write", "ai:execute"] as const;
export type ApiKeyScope = typeof API_KEY_SCOPES[number];

export function isValidApiKeyScopes(value: unknown): value is ApiKeyScope[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > API_KEY_SCOPES.length) return false;
  return new Set(value).size === value.length &&
    value.every((scope): scope is ApiKeyScope => typeof scope === "string" && (API_KEY_SCOPES as readonly string[]).includes(scope));
}

export function hasApiKeyScope(scopes: unknown, requiredScope: ApiKeyScope): boolean {
  return Array.isArray(scopes) && scopes.some((scope) => scope === requiredScope);
}

export function generateApiKey() {
  const secret = randomBytes(32).toString("base64url");
  return { raw: `okk_live_${secret}`, prefix: `okk_live_${secret.slice(0, 8)}` };
}

export function hashApiKey(raw: string) {
  const pepper = process.env.API_KEY_PEPPER;
  if (!pepper || Buffer.byteLength(pepper) < 32) throw new Error("API_KEY_PEPPER must contain at least 32 bytes");
  return createHmac("sha256", pepper).update(raw).digest("hex");
}
