import type { Metadata } from "next";
import { blogConfig, LANDING_URL, siteUrl } from "@/lib/blog";
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const blog = blogConfig();
  const title = `${blog.name} 소개`;
  const description = `${blog.tagline}. ${blog.audience} 맞춤으로 ${blog.keyword} 이야기를 쉬운 말로 정리하는 블로그 소개입니다.`;
  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: { title, description, url: `${siteUrl()}/about`, siteName: blog.name, locale: "ko_KR", type: "website" },
  };
}
export default function About() {
  const blog = blogConfig();
  return (
    <article className="post">
      <h1>{blog.name} 소개</h1>
      <p>{blog.tagline}.</p>
      <p>{blog.audience} 맞춤으로, {blog.keyword} 이야기를 쉬운 말로 정리합니다. 없는 수치나 경험은 만들지 않고, 모르는 건 정보 없음이라고 말합니다.</p>
      <p>글은 예약하면 정한 시간 뒤 자동으로 공개됩니다. 새 글 초안은 사람이 확인한 뒤에만 발행합니다.</p>
      <div className="landing-cta">내 계획도 망할 이유부터 점검해보고 싶다면 <a href={LANDING_URL}>Mikey 소개 페이지</a>에서 샘플 결과를 눌러보세요.</div>
    </article>
  );
}
