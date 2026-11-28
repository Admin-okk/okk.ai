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
  const parts = path.split("/");
  return !path.startsWith("/") && !parts.some(part => part === ".." || part === ".") &&
    !/(^|\\/)\\.env(?:$|\\.)/i.test(path) &&
    !/(^|\\/)(id_rsa|id_ed25519|\\.npmrc|\\.pypirc)(\\/|$)/i.test(path) &&
    !/(^|\\/)(node_modules|\\.git|\\.next|dist|build)(\\/|$)/i.test(path);
}
