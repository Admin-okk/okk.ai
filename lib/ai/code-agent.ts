export type CodeAgentPromptInput = {
  repository: string;
  branch?: string;
  paths?: string;
  objective: string;
  workflow: string;
  source: string;
};

export function isValidRepositorySlug(value: string): boolean {
  return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(value.trim());
}

export function buildCodeAgentPrompt(input: CodeAgentPromptInput): string {
  const prompt = [
    "Repository: " + input.repository.trim(),
    "Branch / ref: " + (input.branch?.trim() || "not specified"),
    "Relevant paths: " + (input.paths?.trim() || "not specified"),
    "Developer objective: " + input.objective.trim(),
    "Workflow: " + input.workflow,
    "Repository source, diff or logs supplied by developer:",
    input.source.trim()
  ].join("\n\n");
  if (prompt.length > 6000) {
    throw new Error("Code Agent context exceeds the gateway's 6,000-character prompt limit.");
  }
  return prompt;
}

export function isSafeCodeAgentPath(path: string): boolean {
  if (!path || path.length > 240 || path.startsWith("/") || path.includes("\\") || /[\u0000-\u001f\u007f]/.test(path)) {
    return false;
  }
  const parts = path.split("/");
  if (parts.some(part => !part || part === "." || part === "..")) return false;
  const blockedSegments = new Set([
    "node_modules", ".git", ".next", "dist", "build",
    ".ssh", ".aws", ".azure", ".kube", ".gnupg", ".docker",
    ".npmrc", ".pypirc", ".netrc", ".envrc"
  ]);
  const blockedNames = new Set([
    "id_rsa", "id_ed25519", "id_ecdsa", "id_dsa",
    "credentials", "credentials.json", "secrets.json",
    "secrets.yaml", "secrets.yml", "service-account.json",
    "service-account-key.json", ".git-credentials"
  ]);
  return !parts.some(part => {
    const name = part.toLowerCase();
    return blockedSegments.has(name) ||
      blockedNames.has(name) ||
      /^\.env(?:$|\.)/i.test(name) ||
      /^(?:credentials|secrets)(?:\.|$)/i.test(name) ||
      /\.(?:pem|key|p12|pfx|ppk|jks|keystore|tfstate|tfstate\.backup)$/i.test(name);
  });
}


export type CodeAgentTreeEntry = { path?: string; type?: string; size?: number };
export type CodeAgentTreeFile = { path: string; size: number };

export function filterCodeAgentTree(entries: CodeAgentTreeEntry[], apiTruncated = false): {
  files: CodeAgentTreeFile[];
  truncated: boolean;
} {
  const safeFiles = entries
    .filter(item => item.type === "blob" && typeof item.path === "string" && isSafeCodeAgentPath(item.path))
    .filter(item => (item.size ?? 0) <= 80_000);
  const files = safeFiles
    .slice(0, 500)
    .map(item => ({ path: item.path as string, size: item.size ?? 0 }));
  return { files, truncated: apiTruncated || safeFiles.length > 500 };
}
