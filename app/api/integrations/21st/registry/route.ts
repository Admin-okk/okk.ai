import { NextResponse } from "next/server";
import { agentElementsRegistryPath } from "@/lib/integrations/21st-mcp";
import { apiError, rateLimitRequest } from "@/lib/security";

export const runtime = "nodejs";
export const revalidate = 300;
const REGISTRY_ORIGIN = "https://agent-elements.21st.dev";

export async function GET(request: Request) {
  const throttle = await rateLimitRequest(request, "integration-agent-elements-registry", 60);
  if (!throttle.allowed) return apiError("Registry rate limit exceeded", 429);
  const url = new URL(request.url);
  const source = url.searchParams.get("source") || "agent-elements";
  if (source !== "agent-elements") return apiError("Unsupported registry source", 400);
  const path = agentElementsRegistryPath(url.searchParams.get("component"));
  if (!path) return apiError("Invalid component slug. Use index.json or a lowercase component slug.", 400);
  try {
    const upstream = await fetch(new URL(path, REGISTRY_ORIGIN), {
      headers: { accept: "application/json" },
      next: { revalidate: 300 }
    });
    if (!upstream.ok) return apiError(`Upstream registry returned ${upstream.status}`, upstream.status === 404 ? 404 : 502);
    const data = await upstream.json();
    return NextResponse.json({ source, path, data }, {
      headers: { "cache-control": "public, s-maxage=300, stale-while-revalidate=600", "x-content-type-options": "nosniff" }
    });
  } catch {
    return apiError("Agent Elements registry is unavailable", 502);
  }
}
