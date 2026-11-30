export function isAllowedOrigin(requestUrl: string, originHeader: string | null, configuredOrigin?: string): boolean {
  if (!originHeader) return true;

  let requestOrigin: string;
  try {
    requestOrigin = new URL(requestUrl).origin;
  } catch {
    return false;
  }

  // The request's actual origin is authoritative for isolated Preview hosts.
  // APP_ORIGIN remains an additional explicitly configured canonical origin.
  if (originHeader === requestOrigin) return true;
  if (!configuredOrigin) return false;

  try {
    return originHeader === new URL(configuredOrigin).origin;
  } catch {
    return false;
  }
}
