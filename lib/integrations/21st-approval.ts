import { jwtVerify, SignJWT } from "jose";

const encoder = new TextEncoder();
export async function createTwentyFirstApprovalToken(secret: string, userId: string, toolName: string) {
  return new SignJWT({ tool: toolName, purpose: "21st-mcp-tool-approval" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer("okk")
    .setAudience("okk-21st-mcp")
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("2m")
    .sign(encoder.encode(secret));
}

export async function verifyTwentyFirstApprovalToken(secret: string, token: string, userId: string, toolName: string) {
  try {
    const { payload } = await jwtVerify(token, encoder.encode(secret), {
      issuer: "okk", audience: "okk-21st-mcp"
    });
    return payload.sub === userId &&
      payload.purpose === "21st-mcp-tool-approval" &&
      payload.tool === toolName;
  } catch {
    return false;
  }
}
