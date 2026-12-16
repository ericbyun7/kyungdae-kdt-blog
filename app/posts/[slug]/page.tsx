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
      {blog.id === "ai-guide" && post.slug === "ask-chatgpt-well" && (
        <aside className="prompt-box" aria-label="바로 복사해서 쓰는 프롬프트">
          <h2>바로 복사해서 쓰는 프롬프트</h2>
          <p>아래 문장을 복사해서, 대괄호 안만 내 상황에 맞게 바꾸면 돼요.</p>
          <pre><code>{`너는 [역할]이야. [누가 읽을지]가 읽을 [무엇]을 써줘. 길이는 [숫자]문장으로, 말투는 [쉬운 말/친절하게]로 해줘. 꼭 들어갈 내용: [내용]. 예시는 이 모양으로: [예시]`}</code></pre>
          <div className="prompt-compare">
            <div>
              <h3>그냥 물으면</h3>
              <p className="q">“안내문 써줘”</p>
              <p>누가 읽을지 몰라서 길고 딱딱한 글이 나오기 쉬워요.</p>
            </div>
            <div>
              <h3>이렇게 물으면</h3>
              <p className="q">“처음 오는 손님이 읽을 안내문을 세 문장으로, 쉬운 말로 써줘”</p>
              <p>읽을 사람과 길이가 정해져서 바로 쓸 수 있는 답이 나와요.</p>
            </div>
          </div>
        </aside>
      )}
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
