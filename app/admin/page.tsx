"use client";
import { useCallback, useEffect, useState } from "react";

type Post = { slug: string; title: string; description: string; body: string; category: string; tags: string[]; status: string; publish_at: string | null };
const empty: Post = { slug: "", title: "", description: "", body: "", category: "", tags: [], status: "draft", publish_at: null };

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [blogName, setBlogName] = useState("");
  const [form, setForm] = useState<Post>(empty);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/posts", { cache: "no-store" });
    if (res.status === 401) { setAuthed(false); return; }
    const data = await res.json();
    setAuthed(true); setPosts(data.posts || []); setCategories(data.blog?.categories || []); setBlogName(data.blog?.name || "");
    if (!data.supabaseReady) setMsg("Supabase 환경 변수가 아직 없어요. README를 확인하세요.");
  }, []);
  useEffect(() => { load(); }, [load]);

  async function login() {
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const data = await res.json();
    if (data.ok) load(); else setMsg(data.error || "로그인 실패");
  }
  async function save() {
    const payload = { ...form, category: form.category || categories[0], publish_at: form.status === "scheduled" && form.publish_at ? new Date(form.publish_at).toISOString() : form.status === "published" ? (form.publish_at ? new Date(form.publish_at).toISOString() : new Date().toISOString()) : null };
    const res = await fetch("/api/admin/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    setMsg(data.ok ? "저장됐어요." : data.error || "저장 실패");
    if (data.ok) { setForm(empty); load(); }
  }
  async function unpublish(slug: string) {
    await fetch("/api/admin/unpublish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug }) });
    setMsg("비공개로 돌렸어요."); load();
  }

  if (authed === null) return <p className="empty">확인 중…</p>;
  if (!authed) return (
    <div style={{ maxWidth: 420, margin: "50px auto" }}>
      <h1>관리자 로그인</h1>
      <label>비밀번호</label>
      <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} />
      <button onClick={login}>로그인</button>
      {msg && <p role="status">{msg}</p>}
    </div>
  );
  return (
    <div style={{ padding: "30px 0 60px" }}>
      <h1>{blogName} 관리자</h1>
      {msg && <p role="status">{msg}</p>}
      <table className="admin-list"><thead><tr><th>제목</th><th>상태</th><th>예약 시간</th><th></th></tr></thead>
        <tbody>{posts.map((p) => (
          <tr key={p.slug}><td>{p.title}<br /><span className="meta">/{p.slug} · {p.category}</span></td>
            <td>{p.status === "published" ? "공개" : p.status === "scheduled" ? "예약" : "초안"}</td>
            <td>{p.publish_at ? new Date(p.publish_at).toLocaleString("ko-KR") : "-"}</td>
            <td><button className="secondary" onClick={() => setForm({ ...p, publish_at: p.publish_at ? p.publish_at.slice(0, 16) : null })}>수정</button>{" "}
            <button className="secondary" onClick={() => unpublish(p.slug)}>비공개로</button></td></tr>
        ))}</tbody></table>
      <h2>{form.slug ? "글 수정" : "새 글"}</h2>
      <label>제목</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      <label>주소 (slug, 영문·하이픈)</label><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="cafe-fail-reasons" />
      <label>한 줄 설명</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <label>카테고리</label>
      <select value={form.category || categories[0] || ""} onChange={(e) => setForm({ ...form, category: e.target.value })}>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <label>본문 (마크다운, ## 소제목, - 목록)</label>
      <textarea rows={16} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
      <p className="meta">공백 제외 {form.body.replace(/\s/g, "").length}자 (700자 이상 권장)</p>
      <label>상태</label>
      <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
        <option value="draft">초안 (비공개)</option>
        <option value="scheduled">예약 발행</option>
        <option value="published">지금 공개</option>
      </select>
      {form.status === "scheduled" && (<><label>예약 시간</label><input type="datetime-local" value={form.publish_at || ""} onChange={(e) => setForm({ ...form, publish_at: e.target.value })} /></>)}
      <button onClick={save}>저장</button>{" "}
      <button className="secondary" onClick={() => setForm(empty)}>새로 쓰기</button>
    </div>
  );
}
