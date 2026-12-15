import { NextResponse } from "next/server";
import { isAdmin, unpublishPost } from "@/lib/server";
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "로그인이 필요해요." }, { status: 401 });
  const { slug } = await req.json().catch(() => ({}));
  const result = await unpublishPost(String(slug || ""));
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
