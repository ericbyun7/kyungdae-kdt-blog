import { NextResponse } from "next/server";
import { checkPassword, makeSession } from "@/lib/server";
export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD) return NextResponse.json({ ok: false, error: "ADMIN_PASSWORD 환경 변수가 없어요." }, { status: 503 });
  if (!checkPassword(String(password || ""))) return NextResponse.json({ ok: false, error: "비밀번호가 틀렸어요." }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("blog_admin", makeSession(), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
  return res;
}
