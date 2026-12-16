import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogConfig, readingMinutes, displayDate, siteUrl, thumbBackground, LANDING_URL } from "@/lib/blog";
import { getVisiblePost, listVisiblePosts } from "@/lib/server";
import { renderMarkdown } from "@/lib/markdown";

export const dynamic = "force-dynamic"; // v1: no cache

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getVisiblePost(slug);
  if (!post) return { title: "글을 찾을 수 없어요", robots: { index: false } };
  const blog = blogConfig();
  return {
    title: post.title, description: post.description,
    alternates: { canonical: `/posts/${post.slug}` },
    openGraph: { title: post.title, description: post.description, url: `${siteUrl()}/posts/${post.slug}`, siteName: blog.name, locale: "ko_KR", type: "article" },
  };
}
export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getVisiblePost(slug);
  if (!post) notFound();
  const blog = blogConfig();
  const all = await listVisiblePosts();
  const idx = all.findIndex((p) => p.slug === slug);
  const prev = all[idx + 1]; const next = all[idx - 1];
  const jsonLd = {
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: post.title, description: post.description,
    datePublished: post.publish_at || post.published_at || post.created_at,
    author: { "@type": "Person", name: "Mikey" },
    mainEntityOfPage: `${siteUrl()}/posts/${post.slug}`,
  };
  return (
    <article className="post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Link className="back-link" href="/">← 글 목록으로</Link>
      <div className="post-hero" style={{ background: thumbBackground(blog, post.category) }}>
        <span className="thumb-mark" aria-hidden="true">{post.category.slice(0, 1)}</span>
        <span className="badge">{post.category}</span>
        <h1>{post.title}</h1>
        <p className="lead">{post.description}</p>
        <p className="meta">{displayDate(post)} · 약 {readingMinutes(post.body)}분 읽기 · {blog.name}</p>
      </div>
      <div className="post-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }} />
      {post.tags?.length > 0 && (
        <div className="tags">{post.tags.map((t) => <span key={t} className="tag">#{t}</span>)}</div>
      )}
      <div className="landing-cta"><span>내 계획도 점검해보기 — <a href={LANDING_URL}>Mikey 소개 페이지에서 샘플 결과 보기</a></span></div>
      {(prev || next) && (
        <nav className="prev-next" aria-label="이전 글과 다음 글">
          {prev ? (
            <Link href={`/posts/${prev.slug}`}><span className="dir">← 이전 글</span><span className="ttl">{prev.title}</span></Link>
          ) : <span />}
          {next && (
            <Link href={`/posts/${next.slug}`}><span className="dir">다음 글 →</span><span className="ttl">{next.title}</span></Link>
          )}
        </nav>
      )}
    </article>
  );
}
