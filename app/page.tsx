import Link from "next/link";
import { blogConfig, readingMinutes, displayDate } from "@/lib/blog";
import { listVisiblePosts } from "@/lib/server";

export const dynamic = "force-dynamic"; // v1: no cache, scheduled test first

export default async function Home() {
  const blog = blogConfig();
  const posts = await listVisiblePosts();
  return (
    <>
      <section className="hero">
        <h1>{blog.tagline}</h1>
        <p>{blog.keyword}을 쉬운 말로 정리합니다. 모르는 건 정보 없음이라고 말해요.</p>
      </section>
      {posts.length === 0 ? (
        <p className="empty">아직 공개된 글이 없어요. 곧 첫 글이 올라옵니다.</p>
      ) : (
        <section className="grid">
          {posts.map((p) => (
            <Link key={p.slug} className="card" href={`/posts/${p.slug}`}>
              <div className="thumb"><span className="cat">{p.category}</span><span className="t">{p.title}</span></div>
              <div className="body">
                <p className="desc">{p.description}</p>
                <span className="meta">{displayDate(p)} · 약 {readingMinutes(p.body)}분</span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
