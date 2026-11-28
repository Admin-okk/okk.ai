import { createHmac, randomBytes } from "node:crypto";

export function generateApiKey() {
  const secret = randomBytes(32).toString("base64url");
  return { raw: `okk_live_${secret}`, prefix: `okk_live_${secret.slice(0, 8)}` };
}

export function hashApiKey(raw: string) {
  const pepper = process.env.API_KEY_PEPPER;
  if (!pepper || Buffer.byteLength(pepper) < 32) throw new Error("API_KEY_PEPPER must contain at least 32 bytes");
  return createHmac("sha256", pepper).update(raw).digest("hex");
}