import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, getSession, rateLimitRequest, sameOrigin } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  repository: z.string().regex(/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/).max(120),
  ref: z.string().trim().min(1).max(160),
  paths: z.array(z.string().trim().min(1).max(240)).min(1).max(8)
});

function safePath(path: string): boolean {
  const parts = path.split("/");
  return !path.startsWith("/") && !parts.some(part => part === ".." || part === ".") &&
    !/(^|\/)(\.env(?:\.|$)|id_rsa|id_ed25519|\.npmrc|\.pypirc)(\/|$)/i.test(path) &&
    !/(^|\/)(node_modules|\.git|\.next|dist|build)(\/|$)/i.test(path);
}

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return apiError("Cross-origin request rejected.", 403);
  if (!await getSession()) return apiError("Sign in to load repository source into Code Agent.", 401);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Provide a valid owner/repository, ref and up to 8 file paths.", 400);
  if (!parsed.data.paths.every(safePath)) return apiError("The selected paths include a protected or unsupported location.", 400);

  try {
    const limit = await rateLimitRequest(request, "opclax-code-agent-repository", 10);
    if (!limit.allowed) return apiError("Repository context limit reached. Try again in one minute.", 429);
  } catch {
    return apiError("Repository rate limiting is unavailable. Configure the Preview D1 database and AUTH_SECRET.", 503);
  }

  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "user-agent": "OPCLAX-Code-Agent"
  };
  if (process.env.GITHUB_TOKEN) headers.authorization = "Bearer " + process.env.GITHUB_TOKEN;

  const { repository, ref, paths } = parsed.data;
  const files: Array<{ path: string; content: string; truncated: boolean }> = [];
  let totalChars = 0;
  for (const path of [...new Set(paths)]) {
    const url = "https://api.github.com/repos/" + repository + "/contents/" +
      path.split("/").map(encodeURIComponent).join("/") + "?ref=" + encodeURIComponent(ref);
    const response = await fetch(url, { headers, cache: "no-store" });
    if (!response.ok) {
      const message = response.status === 404
        ? "Repository or file not found, or the configured GitHub token cannot access it."
        : response.status === 401 || response.status === 403
          ? "GitHub denied repository access. Check GITHUB_TOKEN permissions and rate limits."
          : "GitHub repository request failed (" + response.status + ").";
      return apiError(message, response.status === 404 ? 404 : response.status === 401 || response.status === 403 ? 403 : 502);
    }
    const item = await response.json() as { type?: string; encoding?: string; content?: string; size?: number; path?: string };
    if (item.type !== "file" || item.encoding !== "base64" || typeof item.content !== "string") {
      return apiError("Only regular text files can be loaded into Code Agent.", 400);
    }
    if ((item.size ?? 0) > 80_000) return apiError("File is larger than the 80 KB per-file context limit: " + path, 413);
    const decoded = Buffer.from(item.content.replace(/\s/g, ""), "base64").toString("utf8");
    const remaining = 30_000 - totalChars;
    if (remaining <= 0) break;
    const content = decoded.slice(0, remaining);
    files.push({ path: item.path ?? path, content, truncated: content.length < decoded.length });
    totalChars += content.length;
  }
  return NextResponse.json({ repository, ref, files, totalChars, truncated: files.some(file => file.truncated) });
}
