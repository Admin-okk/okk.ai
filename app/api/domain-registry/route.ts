import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { apiError, getSession } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CfEnvelope<T> = { success: boolean; errors?: { code: number; message: string }[]; result: T };
type Zone = {
  id: string; name: string; status: string; paused: boolean;
  name_servers?: string[]; original_name_servers?: string[] | null;
  activated_on?: string | null; modified_on?: string;
  plan?: { name?: string };
};
type DnsRecord = {
  id: string; type: string; name: string; content: string; ttl: number;
  proxied?: boolean; priority?: number; comment?: string | null;
};
type Setting = { id: string; value?: string; editable?: boolean };
type CertificatePack = {
  id: string; type?: string; status?: string; hosts?: string[];
  certificate_authority?: string; expires_on?: string | null;
};
type WorkerScript = { id: string; modified_on?: string; created_on?: string; usage_model?: string };

async function cfGet<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Cloudflare API returned HTTP ${response.status}`);
  const payload = await response.json() as CfEnvelope<T>;
  if (!payload.success) throw new Error(payload.errors?.map(error => error.message).join("; ") || "Cloudflare API request failed");
  return payload.result;
}

async function readRdapNameservers(domain: string): Promise<{ nameservers: string[]; registrar: string | null; source: string; status: "matched" | "mismatch" | "unavailable" }> {
  try {
    const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      headers: { Accept: "application/rdap+json, application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(6500)
    });
    if (!response.ok) return { nameservers: [], registrar: null, source: "RDAP unavailable", status: "unavailable" };
    const data = await response.json() as { nameservers?: { ldhName?: string }[]; entities?: { roles?: string[]; vcardArray?: [string, Array<[string, unknown, string, unknown]>] }[] };
    const nameservers = (data.nameservers ?? []).map(item => item.ldhName?.toLowerCase().replace(/\.$/, "")).filter((value): value is string => Boolean(value)).sort();
    const registrarEntity = data.entities?.find(entity => entity.roles?.includes("registrar"));
    const registrarName = registrarEntity?.vcardArray?.[1]?.find(([key]) => key === "fn")?.[3];
    return { nameservers, registrar: typeof registrarName === "string" ? registrarName : null, source: "Public RDAP", status: nameservers.length ? "matched" : "unavailable" };
  } catch {
    return { nameservers: [], registrar: null, source: "RDAP unavailable", status: "unavailable" };
  }
}

const normalize = (values: string[] = []) => values.map(value => value.toLowerCase().replace(/\.$/, "")).sort();

export async function GET() {
  try {
    const { env } = getCloudflareContext();
    const bindings = env as unknown as { CLOUDFLARE_API_TOKEN?: string; CLOUDFLARE_ACCOUNT_ID?: string };
    const token = bindings.CLOUDFLARE_API_TOKEN;
    const accountId = bindings.CLOUDFLARE_ACCOUNT_ID;

    if (!token || !accountId) {
      return NextResponse.json({
        status: "not_configured",
        message: "The Domain Manager interface is ready. A scoped Cloudflare read-only connection is required before private account inventory can be displayed.",
        zones: [], workers: [], checkedAt: new Date().toISOString()
      }, { headers: { "Cache-Control": "no-store" } });
    }

    // Account inventory remains private until the existing application admin session is available.
    const session = await getSession();
    if (!session || session.role !== "ADMIN") return apiError("Administrator access required for live Cloudflare inventory", 403);

    const [zones, workers] = await Promise.all([
      cfGet<Zone[]>(`/zones?account.id=${encodeURIComponent(accountId)}&per_page=50&order=name`, token),
      cfGet<WorkerScript[]>(`/accounts/${encodeURIComponent(accountId)}/workers/scripts?per_page=100`, token)
    ]);

    const enrichedZones = await Promise.all(zones.map(async zone => {
      const [recordsResult, routesResult, sslResult, tlsResult, httpsResult, certsResult, rdap] = await Promise.allSettled([
        cfGet<DnsRecord[]>(`/zones/${encodeURIComponent(zone.id)}/dns_records?per_page=100&order=type`, token),
        cfGet<{ id: string; pattern: string; script?: string | null }[]>(`/zones/${encodeURIComponent(zone.id)}/workers/routes`, token),
        cfGet<Setting>(`/zones/${encodeURIComponent(zone.id)}/settings/ssl`, token),
        cfGet<Setting>(`/zones/${encodeURIComponent(zone.id)}/settings/min_tls_version`, token),
        cfGet<Setting>(`/zones/${encodeURIComponent(zone.id)}/settings/always_use_https`, token),
        cfGet<CertificatePack[]>(`/zones/${encodeURIComponent(zone.id)}/ssl/certificate_packs?status=all`, token),
        readRdapNameservers(zone.name)
      ]);

      const records = recordsResult.status === "fulfilled" ? recordsResult.value : [];
      const routes = routesResult.status === "fulfilled" ? routesResult.value : [];
      const ssl = sslResult.status === "fulfilled" ? sslResult.value.value ?? null : null;
      const minTlsVersion = tlsResult.status === "fulfilled" ? tlsResult.value.value ?? null : null;
      const alwaysUseHttps = httpsResult.status === "fulfilled" ? httpsResult.value.value ?? null : null;
      const certificates = certsResult.status === "fulfilled" ? certsResult.value : [];
      const registrarNs = rdap.status === "fulfilled" ? rdap.value : { nameservers: [], registrar: null, source: "RDAP unavailable", status: "unavailable" as const };
      const assigned = normalize(zone.name_servers);
      const registered = normalize(registrarNs.nameservers);
      const nameserverStatus = registered.length && assigned.length
        ? (registered.length === assigned.length && registered.every((value, index) => value === assigned[index]) ? "matched" : "mismatch")
        : "unavailable";

      return {
        ...zone,
        dnsRecords: records,
        dnsRecordCount: records.length,
        routes,
        ssl: { mode: ssl, minTlsVersion, alwaysUseHttps, certificates },
        registrar: registrarNs.registrar,
        nameserverMonitor: { assigned, registrar: registered, registrarSource: registrarNs.source, status: nameserverStatus }
      };
    }));

    return NextResponse.json({
      status: "connected",
      source: "Cloudflare API · read-only",
      accountId,
      zones: enrichedZones,
      workers,
      checkedAt: new Date().toISOString()
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({
      status: "error",
      message: error instanceof Error ? error.message : "Unable to read Cloudflare inventory",
      zones: [], workers: [], checkedAt: new Date().toISOString()
    }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
