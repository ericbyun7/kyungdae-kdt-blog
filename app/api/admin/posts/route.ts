import { NextResponse } from "next/server";
import { isAdmin, listAdminPosts, savePost, supabaseReady } from "@/lib/server";
import { blogConfig } from "@/lib/blog";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "로그인이 필요해요." }, { status: 401 });
  const blog = blogConfig();
  return NextResponse.json({ ok: true, blog: { id: blog.id, name: blog.name, categories: blog.categories }, supabaseReady: supabaseReady(), posts: await listAdminPosts() });
}
export async function POST(req: Request) {
  // Server verifies session blog ownership on every save (not just hidden UI)
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "로그인이 필요해요." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const result = await savePost(body); // blog_id forced to this blog inside savePost
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
