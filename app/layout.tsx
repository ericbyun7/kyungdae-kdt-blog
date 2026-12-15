import type { Metadata } from "next";
import Link from "next/link";
import { blogConfig, siteUrl, LANDING_URL } from "@/lib/blog";
import "./globals.css";

export function generateMetadata(): Metadata {
  const blog = blogConfig();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${blog.name} | ${blog.keyword}`, template: `%s | ${blog.name}` },
    description: `${blog.tagline}. ${blog.keyword}을 쉬운 말로 정리합니다.`,
    alternates: { canonical: "/" },
    openGraph: { title: blog.name, description: blog.tagline, url: siteUrl(), siteName: blog.name, locale: "ko_KR", type: "website" },
    robots: { index: true, follow: true },
  };
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const blog = blogConfig();
  return (
    <html lang="ko">
      <body style={{ ["--accent" as string]: blog.accent }}>
        <header className="site"><div className="wrap">
          <Link className="logo" href="/">{blog.name.replace("마이키의 ", "마이키의 ")}<span>.</span></Link>
          <nav><Link href="/">글 목록</Link><Link href="/about">소개</Link><a href={LANDING_URL}>마이키 소개</a></nav>
        </div></header>
        <main className="wrap">{children}</main>
        <footer className="site"><div className="wrap">{blog.name} · {blog.audience}를 위한 블로그 · <a href={LANDING_URL}>내 계획도 점검해보기</a></div></footer>
      </body>
    </html>
  );
}
