function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function inline(s: string): string {
  return esc(s)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
}
function tableCells(line: string): string[] {
  return line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
}
function isTableRow(t: string): boolean {
  return t.startsWith("|") && t.endsWith("|") && t.length > 2;
}
function isTableSep(t: string): boolean {
  return isTableRow(t) && tableCells(t).every((c) => /^:?-{3,}:?$/.test(c));
}
export function renderMarkdown(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let inList = false;
  let inCode = false;
  const codeBuf: string[] = [];
  const closeList = () => { if (inList) { out.push("</ul>"); inList = false; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();
    if (t.startsWith("```")) {
      if (inCode) {
        out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
        codeBuf.length = 0;
        inCode = false;
      } else {
        closeList();
        inCode = true;
      }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }
    // Markdown table: header row + separator row + body rows.
    if (isTableRow(t) && i + 1 < lines.length && isTableSep(lines[i + 1].trim())) {
      closeList();
      const head = tableCells(t).map((c) => `<th>${inline(c)}</th>`).join("");
      const bodyRows: string[] = [];
      i += 2;
      while (i < lines.length && isTableRow(lines[i].trim())) {
        bodyRows.push(`<tr>${tableCells(lines[i].trim()).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`);
        i++;
      }
      i--; // outer loop increments past the last consumed line
      out.push(`<table><thead><tr>${head}</tr></thead><tbody>${bodyRows.join("")}</tbody></table>`);
      continue;
    }
    if (/^[-*] /.test(t)) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${inline(t.slice(2))}</li>`);
      continue;
    }
    closeList();
    if (!t) continue;
    if (t.startsWith("### ")) out.push(`<h3>${inline(t.slice(4))}</h3>`);
    else if (t.startsWith("## ")) out.push(`<h2>${inline(t.slice(3))}</h2>`);
    else if (t.startsWith("# ")) out.push(`<h2>${inline(t.slice(2))}</h2>`);
    else if (t.startsWith("> ")) out.push(`<blockquote>${inline(t.slice(2))}</blockquote>`);
    else out.push(`<p>${inline(t)}</p>`);
  }
  if (inCode && codeBuf.length) out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
  closeList();
  return out.join("\n");
}
