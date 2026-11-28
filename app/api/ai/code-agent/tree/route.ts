import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, getSession, rateLimitRequest, sameOrigin } from "@/lib/security";
import { isSafeCodeAgentPath } from "@/lib/ai/code-agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  repository: z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/).max(120),
  ref: z.string().trim().min(1).max(160)
});

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected.", 403);
  if (!await getSession()) return apiError("Sign in to browse repository paths in Code Agent.", 401);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Provide a valid owner/repository and ref.", 400);

  try {
    const limit = await rateLimitRequest(request, "opclax-code-agent-tree", 10);
    if (!limit.allowed) return apiError("Repository tree limit reached. Try again in one minute.", 429);
  } catch {
    return apiError("Repository rate limiting is unavailable. Configure the Preview D1 database and AUTH_SECRET.", 503);
  }

  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "user-agent": "OPCLAX-Code-Agent"
  };
  if (process.env.GITHUB_TOKEN) headers.authorization = "Bearer " + process.env.GITHUB_TOKEN;

  const { repository, ref } = parsed.data;
  const url = "https://api.github.com/repos/" + repository + "/git/trees/" + encodeURIComponent(ref) + "?recursive=1";
  const response = await fetch(url, { headers, cache: "no-store" });
  if (!response.ok) {
    const message = response.status === 404
      ? "Repository or ref not found, or the configured GitHub token cannot access it."
      : response.status === 401 || response.status === 403
        ? "GitHub denied repository access. Check GITHUB_TOKEN permissions and rate limits."
        : "GitHub repository tree request failed (" + response.status + ").";
    return apiError(message, response.status === 404 ? 404 : response.status === 401 || response.status === 403 ? 403 : 502);
  }

  const payload = await response.json() as { tree?: Array<{ path?: string; type?: string; size?: number }>; truncated?: boolean };
  const files = (payload.tree ?? [])
    .filter(item => item.type === "blob" && typeof item.path === "string" && isSafeCodeAgentPath(item.path))
    .filter(item => (item.size ?? 0) <= 80_000)
    .slice(0, 500)
    .map(item => ({ path: item.path as string, size: item.size ?? 0 }));
  return NextResponse.json({ repository, ref, files, truncated: Boolean(payload.truncated) || (payload.tree?.length ?? 0) > 500 });
}
