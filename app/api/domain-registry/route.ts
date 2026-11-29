import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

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
    if (!token || !accountId) {
      return NextResponse.json({
        status: "not_configured",
        message: "Cloudflare read-only credentials are not configured. Add encrypted Worker Secrets to enable live inventory.",
        zones: [], workers: [], checkedAt: new Date().toISOString()
      });
    }

    const [zones, workers] = await Promise.all([
      cfGet<Zone[]>(`/zones?account.id=${encodeURIComponent(accountId)}&per_page=50&order=name`, token),
      cfGet<WorkerScript[]>(`/accounts/${encodeURIComponent(accountId)}/workers/scripts?per_page=100`, token)
    ]);

    const enrichedZones = await Promise.all(zones.map(async zone => {
      let ssl: { value?: string; id?: string } | null = null;
      let routes: { id: string; pattern: string; script?: string | null }[] = [];
      try {
        const settings = await cfGet<{ id: string; value?: string }[]>(
          `/zones/${encodeURIComponent(zone.id)}/settings/ssl`, token
        );
        ssl = settings.find(item => item.id === "ssl") ?? null;
      } catch { /* Keep the zone visible when SSL read permission is missing. */ }
      try {
        routes = await cfGet<typeof routes>(
          `/zones/${encodeURIComponent(zone.id)}/workers/routes`, token
        );
      } catch { /* Keep the zone visible when Workers Routes read permission is missing. */ }
      return { ...zone, ssl, routes };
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
