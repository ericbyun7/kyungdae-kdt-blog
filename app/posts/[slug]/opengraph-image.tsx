import { ImageResponse } from "next/og";
import { blogConfig } from "@/lib/blog";
import { getVisiblePost } from "@/lib/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "블로그 글 대표 이미지";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getVisiblePost(slug);
  const blog = blogConfig();
  // Scheduled/draft posts: no title leak before publish time
  const title = post ? post.title : blog.name;
  const cat = post ? post.category : blog.keyword;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#111", color: "#fff", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ color: blog.accent, fontSize: 34, fontWeight: 700 }}>{cat}</div>
        <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.25 }}>{title}</div>
        <div style={{ fontSize: 30, opacity: 0.85 }}>{blog.name}</div>
      </div>
    ),
    size
  );
}
