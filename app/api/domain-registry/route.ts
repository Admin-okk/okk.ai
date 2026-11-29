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

export async function GET() {
  try {
    const { env } = getCloudflareContext();
    const bindings = env as unknown as { CLOUDFLARE_API_TOKEN?: string; CLOUDFLARE_ACCOUNT_ID?: string };
    const token = bindings.CLOUDFLARE_API_TOKEN;
    const accountId = bindings.CLOUDFLARE_ACCOUNT_ID;

    // The dashboard shell is public. Without a Cloudflare connection, return
    // an empty, non-sensitive state and do not require application auth.
    if (!token || !accountId) {
      return NextResponse.json({
        status: "not_configured",
        message: "Cloudflare read-only connection is not configured yet. The registry UI is available; live inventory will appear after a scoped Cloudflare connection is authorized.",
        zones: [], workers: [], checkedAt: new Date().toISOString()
      }, { headers: { "Cache-Control": "no-store" } });
    }

    // Live account inventory is private: require an administrator only after
    // a Cloudflare credential exists. No auth secrets are created by this route.
    const session = await getSession();
    if (!session || session.role !== "ADMIN") return apiError("Administrator access required for live Cloudflare inventory", 403);

    const [zones, workers] = await Promise.all([
      cfGet<Zone[]>(`/zones?account.id=${encodeURIComponent(accountId)}&per_page=50&order=name`, token),
      cfGet<WorkerScript[]>(`/accounts/${encodeURIComponent(accountId)}/workers/scripts?per_page=100`, token)
    ]);

    const enrichedZones = await Promise.all(zones.map(async zone => {
      let ssl: { value?: string; id?: string } | null = null;
      let routes: { id: string; pattern: string; script?: string | null }[] = [];
      let dnsRecordCount: number | null = null;
      try {
        const setting = await cfGet<{ id: string; value?: string }>(`/zones/${encodeURIComponent(zone.id)}/settings/ssl`, token);
        ssl = setting?.id === "ssl" ? setting : null;
      } catch { /* Zone remains visible when SSL read permission is missing. */ }
      try {
        routes = await cfGet<typeof routes>(`/zones/${encodeURIComponent(zone.id)}/workers/routes`, token);
      } catch { /* Zone remains visible when Workers Routes read permission is missing. */ }
      try {
        const records = await cfGet<{ id: string }[]>(`/zones/${encodeURIComponent(zone.id)}/dns_records?per_page=100`, token);
        dnsRecordCount = records.length;
      } catch { /* DNS count remains unavailable without DNS:Read permission. */ }
      return { ...zone, ssl, routes, dnsRecordCount };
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
