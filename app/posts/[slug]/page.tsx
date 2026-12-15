import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogConfig, readingMinutes, displayDate, siteUrl, LANDING_URL } from "@/lib/blog";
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
    author: { "@type": "Person", name: "마이키" },
    mainEntityOfPage: `${siteUrl()}/posts/${post.slug}`,
  };
  return (
    <article className="post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <span className="badge">{post.category}</span>
      <h1>{post.title}</h1>
      <p className="meta">{displayDate(post)} · 약 {readingMinutes(post.body)}분 · {blog.name}</p>
      <div dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body) }} />
      <div className="landing-cta">내 계획도 점검해보기 — <a href={LANDING_URL}>마이키 소개 페이지에서 샘플 결과 보기</a></div>
      <p>
        {prev && <><Link href={`/posts/${prev.slug}`}>← 이전 글: {prev.title}</Link><br /></>}
        {next && <Link href={`/posts/${next.slug}`}>다음 글: {next.title} →</Link>}
      </p>
    </article>
  );
}
