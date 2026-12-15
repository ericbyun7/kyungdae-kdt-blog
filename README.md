# 마이키의 실패연구소 (블로그 엔진 v1)

Next.js + Supabase 블로그. 첫 버전은 실패연구소 하나만, 공개 목록·글 상세 캐시 끔(dynamic).
예약 글은 예약 시간 전 목록·직접 주소·sitemap·RSS·OG 이미지 어디에도 나오지 않고, 시간 뒤 공개됩니다.
관리자 세션은 blog_id에 묶여 있고, 저장·수정·비공개 요청마다 서버가 소속 블로그를 검증합니다. 삭제는 비공개로 돌리기입니다.

## 내일 할 일 순서
1. Supabase SQL 실행 (아래)
2. GitHub 레포 `ericbyun7/kyungdae-kdt-blog` 만들고 푸시
3. Vercel 프로젝트 `maiki-fail-lab` 만들고 환경 변수 입력 후 배포
4. 관리자에서 공개 글 1개 + 예약 글 1개 입력
5. 예약 전 비공개 → 예약 후 다른 브라우저 공개 확인 (예약 시각·확인 시각 기록)

## Supabase SQL (사용자가 직접 실행)

먼저 기존 posts 테이블이 있는지 확인하세요. 있으면 덮지 않습니다. 이 엔진은 기본으로 `blog_posts` 테이블을 씁니다.

```sql
-- 1) 기존 테이블 확인 (posts가 있어도 건드리지 않음)
select table_name from information_schema.tables
where table_schema = 'public' and table_name in ('posts', 'blog_posts');

-- 2) 블로그용 테이블 생성
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  blog_id text not null,
  slug text not null,
  title text not null,
  description text not null default '',
  body text not null default '',
  category text not null default '',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','scheduled','published')),
  publish_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (blog_id, slug)
);
create index if not exists blog_posts_blog_status_idx
  on public.blog_posts (blog_id, status, publish_at);
alter table public.blog_posts enable row level security;
-- 정책 없음 = service_role만 접근
grant all on public.blog_posts to service_role;
```

## 환경 변수 (Vercel)
- `BLOG_ID=fail-lab`
- `ADMIN_PASSWORD` (블로그마다 다르게, 사용자가 정함)
- `SUPABASE_URL=https://ufixoqdxorpildadxzff.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` (Supabase legacy service_role 키, 서버 전용)
- `NEXT_PUBLIC_SITE_URL=https://maiki-fail-lab.vercel.app`
- (선택) `POSTS_TABLE=blog_posts`

## 로컬 실행
```bash
npm install
npm run build
```
환경 변수가 없어도 빌드는 되고, 홈은 빈 목록으로 뜹니다.
