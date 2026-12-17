import Link from "next/link";
import { blogConfig, readingMinutes, displayDate, thumbBackground, LANDING_URL, type BlogConfig, type Post } from "@/lib/blog";
import { listVisiblePosts } from "@/lib/server";

export const dynamic = "force-dynamic"; // v1: no cache, scheduled test first

function Thumb({ blog, post, large }: { blog: BlogConfig; post: Post; large?: boolean }) {
  return (
    <div className={large ? "thumb thumb-large" : "thumb"} role="img" aria-label={`${post.category} 썸네일: ${post.title}`} style={{ background: thumbBackground(blog, post.category) }}>
      <span className="thumb-mark" aria-hidden="true">{post.category.slice(0, 1)}</span>
      <span className="cat">{post.category}</span>
      <span className="t">{post.title}</span>
    </div>
  );
}

function summaryLines(post: Post): string[] {
  // Only complete sentences written in the description count.
  // Never borrow/truncate body text: if there are not 3, hide the box.
  const sentences = (post.description.match(/[^.!?]+[.!?]/g) || [])
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);
  return sentences.length >= 3 ? sentences.slice(0, 3) : [];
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
  const rest = shown; // "모든 글" includes the featured post too
  const countOf = (c: string) => posts.filter((p) => p.category === c).length;
  const visibleCategories = blog.categories.filter((c) => countOf(c) > 0);
  const summary = featured ? summaryLines(featured) : [];

  return (
    <>
      <section className="hero">
        <span className="hero-name">{blog.name}</span>
        <h1>{blog.tagline}</h1>
        <p>{blog.audience} 맞춤으로, <strong>{blog.keyword}</strong> 이야기를 쉬운 말로 정리해요. 모르는 건 정보 없음이라고 솔직히 말해요.</p>
        <div className="chips">
          <span className="chip chip-key">#{blog.keyword}</span>
          {visibleCategories.map((c) => (
            <span key={c} className="chip">#{c}</span>
          ))}
        </div>
        <p className="hero-stats">글 {posts.length}개 · 주제 {visibleCategories.length}개 · 예약한 시간에 자동으로 공개돼요</p>
      </section>

      <nav className="cat-nav" aria-label="카테고리">
        <Link className={active ? "cat-chip" : "cat-chip on"} href="/">전체 {posts.length}</Link>
        {visibleCategories.map((c) => (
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
              {summary.length === 3 && (
                <aside className="summary-box" aria-label="핵심 3줄 요약">
                  <h3>핵심 3줄 요약</h3>
                  <ol>
                    {summary.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ol>
                </aside>
              )}
              {blog.id === "fail-lab" && (
                <aside className="featured-cta">
                  <p>읽은 김에, 내 계획이 망할 이유도 먼저 찾아보세요.</p>
                  <a href={`${LANDING_URL}/#demo`}>내 계획도 점검하기 →</a>
                </aside>
              )}
              {blog.id === "spending" && (
                <aside className="formula-box" aria-label="최종 가격 계산법">
                  <h3>할인율보다 최종 가격으로 비교하세요</h3>
                  <p className="formula">상품값 + 배송비 − 실제 적용 할인 = <strong>최종 가격</strong></p>
                  <table className="price-compare">
                    <thead>
                      <tr><th scope="col">상품</th><th scope="col">계산</th><th scope="col">최종 가격</th></tr>
                    </thead>
                    <tbody>
                      <tr><th scope="row">A</th><td>상품값 5만 원 + 배송비 3천 원</td><td>5만 3천 원</td></tr>
                      <tr className="winner"><th scope="row">B</th><td>상품값 5만 5천 원 − 할인 7천 원</td><td>4만 8천 원</td></tr>
                    </tbody>
                  </table>
                  <p>상품값만 보면 A가 싸 보이지만, 최종 가격은 <strong>B가 5천 원 더 싸요.</strong></p>
                </aside>
              )}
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
