import { blogConfig, siteUrl } from "@/lib/blog";
import { listVisiblePosts } from "@/lib/server";
export const dynamic = "force-dynamic";
function esc(s: string) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
export async function GET() {
  const blog = blogConfig();
  const posts = await listVisiblePosts(); // visible only
  const items = posts.map((p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${siteUrl()}/posts/${p.slug}</link>
    <guid>${siteUrl()}/posts/${p.slug}</guid>
    <description>${esc(p.description)}</description>
    <pubDate>${new Date(p.publish_at || p.published_at || p.created_at || Date.now()).toUTCString()}</pubDate>
  </item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${esc(blog.name)}</title>
  <link>${siteUrl()}</link>
  <description>${esc(blog.tagline)}</description>
  <language>ko</language>
${items}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "no-store" } });
}
