import type { Metadata } from "next";
import Link from "next/link";
import { blogConfig, siteUrl, LANDING_URL, otherBlogs } from "@/lib/blog";
import { listVisiblePosts } from "@/lib/server";
import "./globals.css";

export function generateMetadata(): Metadata {
  const blog = blogConfig();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${blog.name} | ${blog.keyword}`, template: `%s | ${blog.name}` },
    description: `${blog.tagline}. ${blog.keyword} 이야기를 쉬운 말로 정리합니다.`,
    alternates: { canonical: "/" },
    openGraph: { title: blog.name, description: blog.tagline, url: siteUrl(), siteName: blog.name, locale: "ko_KR", type: "website" },
    robots: { index: true, follow: true },
  };
}
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const blog = blogConfig();
  const posts = await listVisiblePosts();
  const visibleCategories = blog.categories.filter((c) => posts.some((p) => p.category === c));
  return (
    <html lang="ko">
      <body style={{ ["--accent" as string]: blog.accent }}>
        <header className="site"><div className="wrap">
          <Link className="logo" href="/">{blog.name.replace("Mikey의 ", "Mikey의 ")}<span>.</span></Link>
          <nav><Link href="/">글 목록</Link><Link href="/about">소개</Link><a href={LANDING_URL}>Mikey 소개</a></nav>
        </div></header>
        <main className="wrap">{children}</main>
        <footer className="site"><div className="wrap">
          <div className="footer-grid">
            <div>
              <Link className="footer-logo" href="/">{blog.name}<span>.</span></Link>
              <p>{blog.tagline}. {blog.audience} 맞춤으로, {blog.keyword} 이야기를 쉬운 말로 정리해요.</p>
            </div>
            <div>
              <h4>주제</h4>
              <ul>{visibleCategories.map((c) => (
                <li key={c}><Link href={`/?cat=${encodeURIComponent(c)}`}>{c}</Link></li>
              ))}</ul>
            </div>
            <div>
              <h4>Mikey 블로그 모음</h4>
              <ul>{otherBlogs().map((b) => (
                <li key={b.id}><a href={b.url}>{b.name}</a></li>
              ))}</ul>
            </div>
            <div>
              <h4>바로 가기</h4>
              <ul>
                <li><Link href="/">글 목록</Link></li>
                <li><Link href="/about">소개</Link></li>
                <li><a href={LANDING_URL}>Mikey 소개 · 내 계획 점검해보기</a></li>
                <li><a href="/rss.xml">RSS 구독</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>{blog.name} · 글은 예약한 시간에 자동으로 공개돼요</span>
            <span>없는 수치나 경험은 만들지 않아요</span>
          </div>
        </div></footer>
      </body>
    </html>
  );
}
