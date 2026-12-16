import Link from "next/link";
import { blogConfig, readingMinutes, displayDate, thumbBackground, type BlogConfig, type Post } from "@/lib/blog";
import { listVisiblePosts } from "@/lib/server";

export const dynamic = "force-dynamic"; // v1: no cache, scheduled test first

function Thumb({ blog, post, large }: { blog: BlogConfig; post: Post; large?: boolean }) {
  return (
    <div className={large ? "thumb thumb-large" : "thumb"} style={{ background: thumbBackground(blog, post.category) }}>
      <span className="thumb-mark" aria-hidden="true">{post.category.slice(0, 1)}</span>
      <span className="cat">{post.category}</span>
      <span className="t">{post.title}</span>
    </div>
  );
}

function summaryLines(post: Post): string[] {
  const split = (text: string) =>
    text
      .replace(/[#>*`\-]/g, " ")
      .split(/(?<=[.!?])\s+|,\s*|·\s*/)
      .map((s) => s.trim().replace(/[.!?]$/, ""))
      .filter((s) => s.length >= 6);
  const lines = split(post.description);
  if (lines.length < 3) {
    for (const s of split(post.body.replace(/\[[^\]]*\]\([^)]*\)/g, ""))) {
      if (!lines.some((l) => s.includes(l) || l.includes(s))) lines.push(s);
      if (lines.length >= 3) break;
    }
  }
  return lines.slice(0, 3);
}

function Card({ blog, post }: { blog: BlogConfig; post: Post }) {
  return (
    <Link className="card" href={`/posts/${post.slug}`}>
      <Thumb blog={blog} post={post} />
      <div className="body">
        <h3>{post.title}</h3>
        <p className="desc">{post.description}</p>
        <span className="meta">{displayDate(post)} · 약 {readingMinutes(post.body)}분 읽기</span>
      </div>
    </Link>
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const blog = blogConfig();
  const posts = await listVisiblePosts();
  const { cat } = await searchParams;
  const active = cat && blog.categories.includes(cat) ? cat : null;
  const shown = active ? posts.filter((p) => p.category === active) : posts;
  const featured = !active && shown.length > 0 ? shown[0] : null;
  const rest = featured ? shown.slice(1) : shown;
  const countOf = (c: string) => posts.filter((p) => p.category === c).length;

  return (
    <>
      <section className="hero">
        <span className="hero-name">{blog.name}</span>
        <h1>{blog.tagline}</h1>
        <p>{blog.audience} 맞춤으로, <strong>{blog.keyword}</strong> 이야기를 쉬운 말로 정리해요. 모르는 건 정보 없음이라고 솔직히 말해요.</p>
        <div className="chips">
          <span className="chip chip-key">#{blog.keyword}</span>
          {blog.categories.map((c) => (
            <span key={c} className="chip">#{c}</span>
          ))}
        </div>
        <p className="hero-stats">글 {posts.length}개 · 주제 {blog.categories.length}개 · 예약한 시간에 자동으로 공개돼요</p>
      </section>

      <nav className="cat-nav" aria-label="카테고리">
        <Link className={active ? "cat-chip" : "cat-chip on"} href="/">전체 {posts.length}</Link>
        {blog.categories.map((c) => (
          <Link key={c} className={active === c ? "cat-chip on" : "cat-chip"} href={`/?cat=${encodeURIComponent(c)}`}>
            {c} {countOf(c)}
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="empty">{active ? "이 주제 글은 아직 없어요. 곧 올라옵니다." : "아직 공개된 글이 없어요. 곧 첫 글이 올라옵니다."}</p>
      ) : (
        <>
          {featured && (
            <>
              <Link className="featured" href={`/posts/${featured.slug}`}>
                <Thumb blog={blog} post={featured} large />
                <div className="featured-body">
                  <span className="featured-tag">가장 최근 글</span>
                  <h2>{featured.title}</h2>
                  <p>{featured.description}</p>
                  <span className="meta">{displayDate(featured)} · 약 {readingMinutes(featured.body)}분 읽기</span>
                  <span className="read-more">글 읽기 →</span>
                </div>
              </Link>
              <aside className="summary-box" aria-label="핵심 3줄 요약">
                <h3>핵심 3줄 요약</h3>
                <ol>
                  {summaryLines(featured).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
              </aside>
            </>
          )}
          {rest.length > 0 && (
            <>
              <h2 className="section-title">{active ?? "모든 글"}</h2>
              <section className="grid">
                {rest.map((p) => (
                  <Card key={p.slug} blog={blog} post={p} />
                ))}
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
