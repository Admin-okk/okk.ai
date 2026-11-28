import { NextResponse } from "next/server";
import { clearSession, sameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  if (!await sameOrigin(request)) return NextResponse.json({ error: { message: "Cross-origin request rejected" } }, { status: 403 });
  await clearSession();
  return NextResponse.json({ ok: true });
}