export type BlogConfig = {
  id: string; name: string; tagline: string; keyword: string;
  categories: string[]; accent: string; audience: string;
};
const BLOGS: Record<string, BlogConfig> = {
  "fail-lab": {
    id: "fail-lab", name: "Mikey의 실패연구소",
    tagline: "시작하기 전에 망할 이유부터 찾는 곳",
    keyword: "사업 실패 이유",
    categories: ["창업 전 점검", "앱·서비스", "돈 계산", "계획 점검"],
    accent: "#FFC400", audience: "창업·앱을 준비하는 사람",
  },
  "ai-guide": {
    id: "ai-guide", name: "Mikey의 AI 사용설명서",
    tagline: "AI를 처음 쓰는 사람을 위한 쉬운 설명",
    keyword: "AI 활용법",
    categories: ["질문법", "요약·정리", "확인 습관", "글·표 작업"],
    accent: "#3B82F6", audience: "AI를 처음 쓰는 사람",
  },
  "spending": {
    id: "spending", name: "Mikey의 소비의 기술",
    tagline: "돈이 새는 곳을 찾는 쉬운 방법",
    keyword: "돈 아끼는 법",
    categories: ["구독·고정비", "소비 습관", "돈 관리", "구매 비교"],
    accent: "#22C55E", audience: "월급·생활비를 관리하는 사람",
  },
};
export function blogConfig(): BlogConfig {
  return BLOGS[process.env.BLOG_ID || "fail-lab"] || BLOGS["fail-lab"];
}
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://mikey-fail-lab.vercel.app").replace(/\/$/, "");
}
export const LANDING_URL = "https://kyungdae-kdt.vercel.app";
export const BLOG_URLS: Record<string, string> = {
  "fail-lab": "https://mikey-fail-lab.vercel.app",
  "ai-guide": "https://mikey-ai-guide.vercel.app",
  spending: "https://mikey-spending.vercel.app",
};
export function otherBlogs(): { id: string; name: string; tagline: string; url: string }[] {
  const current = blogConfig().id;
  return Object.values(BLOGS)
    .filter((b) => b.id !== current)
    .map((b) => ({ id: b.id, name: b.name, tagline: b.tagline, url: BLOG_URLS[b.id] }));
}
export type Post = {
  id?: string; blog_id: string; slug: string; title: string; description: string;
  body: string; category: string; tags: string[];
  status: "draft" | "scheduled" | "published";
  publish_at: string | null; published_at: string | null;
  created_at?: string; updated_at?: string;
};
export function readingMinutes(body: string): number {
  return Math.max(1, Math.ceil(body.replace(/\s/g, "").length / 500));
}
export function isVisible(p: Post, now = new Date()): boolean {
  if (p.status === "published") return true;
  if (p.status === "scheduled" && p.publish_at) return new Date(p.publish_at) <= now;
  return false;
}
export function displayDate(p: Post): string {
  const d = p.publish_at || p.published_at || p.created_at;
  if (!d) return "";
  return new Date(d).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Seoul" });
}

const BASE_HUE: Record<string, number> = { "fail-lab": 36, "ai-guide": 214, spending: 142 };
export function categoryHue(blog: BlogConfig, category: string): number {
  const i = Math.max(0, blog.categories.indexOf(category));
  return ((BASE_HUE[blog.id] ?? 210) + i * 53) % 360;
}
export function thumbBackground(blog: BlogConfig, category: string): string {
  const h = categoryHue(blog, category);
  // Layered gradient "image" thumbnail: glow + diagonal bands + base gradient.
  // No external image files, so every card always has a thumbnail.
  return [
    `radial-gradient(circle at 85% 12%, hsla(${(h + 70) % 360} 95% 72% / .95) 0 18%, transparent 46%)`,
    `radial-gradient(circle at 8% 96%, hsla(${h} 95% 78% / .75) 0 14%, transparent 42%)`,
    `repeating-linear-gradient(115deg, rgba(255,255,255,.13) 0 14px, transparent 14px 34px)`,
    `linear-gradient(135deg, hsl(${h} 88% 54%) 0%, hsl(${(h + 42) % 360} 85% 40%) 100%)`,
  ].join(", ");
}
