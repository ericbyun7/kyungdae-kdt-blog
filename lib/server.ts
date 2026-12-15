import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { blogConfig, isVisible, type Post } from "./blog";

const TABLE = process.env.POSTS_TABLE || "blog_posts";
export function supabaseReady(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
function headers() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
}
function base() { return `${(process.env.SUPABASE_URL || "").replace(/\/$/, "")}/rest/v1/${TABLE}`; }

export async function listVisiblePosts(): Promise<Post[]> {
  if (!supabaseReady()) return [];
  const blog = blogConfig();
  const now = new Date().toISOString();
  const q = `blog_id=eq.${encodeURIComponent(blog.id)}&or=(status.eq.published,and(status.eq.scheduled,publish_at.lte.${now}))&order=publish_at.desc.nullslast,created_at.desc&select=*`;
  const res = await fetch(`${base()}?${q}`, { headers: headers(), cache: "no-store" });
  if (!res.ok) return [];
  const rows = (await res.json()) as Post[];
  return rows.filter((p) => p.blog_id === blog.id && isVisible(p));
}
export async function getVisiblePost(slug: string): Promise<Post | null> {
  const posts = await listVisiblePosts();
  return posts.find((p) => p.slug === slug) || null;
}
export async function listAdminPosts(): Promise<Post[]> {
  if (!supabaseReady()) return [];
  const blog = blogConfig();
  const res = await fetch(`${base()}?blog_id=eq.${encodeURIComponent(blog.id)}&order=created_at.desc&select=*`, { headers: headers(), cache: "no-store" });
  if (!res.ok) return [];
  return (await res.json()) as Post[];
}
export async function savePost(input: Partial<Post>): Promise<{ ok: boolean; error?: string }> {
  if (!supabaseReady()) return { ok: false, error: "Supabase 환경 변수가 없어요." };
  const blog = blogConfig();
  const row: Post = {
    blog_id: blog.id, // always forced: admin can only write own blog
    slug: String(input.slug || "").trim(),
    title: String(input.title || "").trim(),
    description: String(input.description || "").trim(),
    body: String(input.body || ""),
    category: blog.categories.includes(String(input.category)) ? String(input.category) : blog.categories[0],
    tags: Array.isArray(input.tags) ? input.tags.map(String).slice(0, 8) : [],
    status: ["draft", "scheduled", "published"].includes(String(input.status)) ? (input.status as Post["status"]) : "draft",
    publish_at: input.publish_at || null,
    published_at: input.published_at || null,
    updated_at: new Date().toISOString(),
  };
  if (!row.slug || !row.title) return { ok: false, error: "주소(slug)와 제목이 필요해요." };
  if (row.status === "scheduled" && !row.publish_at) return { ok: false, error: "예약 시간이 필요해요." };
  const res = await fetch(`${base()}?on_conflict=blog_id,slug`, {
    method: "POST",
    headers: { ...headers(), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(row),
  });
  if (!res.ok) return { ok: false, error: `저장 실패 (HTTP ${res.status})` };
  return { ok: true };
}
export async function unpublishPost(slug: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabaseReady()) return { ok: false, error: "Supabase 환경 변수가 없어요." };
  const blog = blogConfig();
  const res = await fetch(`${base()}?blog_id=eq.${encodeURIComponent(blog.id)}&slug=eq.${encodeURIComponent(slug)}`, {
    method: "PATCH", headers: { ...headers(), Prefer: "return=minimal" },
    body: JSON.stringify({ status: "draft", updated_at: new Date().toISOString() }),
  });
  if (!res.ok) return { ok: false, error: `실패 (HTTP ${res.status})` };
  return { ok: true };
}

// --- Admin session bound to blog_id ---
function sign(payload: string): string {
  return createHmac("sha256", process.env.ADMIN_PASSWORD || "").update(payload).digest("hex");
}
export function makeSession(): string {
  const blog = blogConfig();
  const exp = Date.now() + 1000 * 60 * 60 * 12;
  const payload = `${blog.id}.${exp}`;
  return `${payload}.${sign(payload)}`;
}
export async function isAdmin(): Promise<boolean> {
  if (!process.env.ADMIN_PASSWORD) return false;
  const store = await cookies();
  const token = store.get("blog_admin")?.value || "";
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [blogId, exp, sig] = parts;
  if (blogId !== blogConfig().id) return false; // permission separation
  if (Number(exp) < Date.now()) return false;
  const expected = sign(`${blogId}.${exp}`);
  try { return timingSafeEqual(Buffer.from(sig), Buffer.from(expected)); } catch { return false; }
}
export function checkPassword(pw: string): boolean {
  const real = process.env.ADMIN_PASSWORD || "";
  if (!real || pw.length !== real.length) return false;
  try { return timingSafeEqual(Buffer.from(pw), Buffer.from(real)); } catch { return false; }
}
