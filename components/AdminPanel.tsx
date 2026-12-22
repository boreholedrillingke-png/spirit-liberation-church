"use client";
import { useCallback, useState } from "react";
import { base } from "@/data/site";
import type { Notice } from "@/lib/member";

type M = { id: string; name: string; email: string; phone: string; joined: number };

export default function AdminPanel() {
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState(false);
  const [members, setMembers] = useState<M[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");

  const call = useCallback(async (path: string, init: RequestInit = {}) => {
    const r = await fetch(`${base}${path}`, { ...init, headers: { ...(init.headers || {}), authorization: `Bearer ${pw}`, "content-type": "application/json" }, cache: "no-store" });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "Failed");
    return d;
  }, [pw]);

  const load = useCallback(async () => {
    const [m, n] = await Promise.all([call("/api/admin/members"), fetch(`${base}/api/notices`, { cache: "no-store" }).then((r) => r.json())]);
    setMembers(m.items); setNotices(n.items || []);
  }, [call]);

  async function login(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    try { await load(); setAuthed(true); } catch (x) { setMsg((x as Error).message); }
  }
  async function send(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    try { await call("/api/admin/notice", { method: "POST", body: JSON.stringify({ title, body }) }); setTitle(""); setBody(""); setMsg("Sent. Members will see it on their bell."); await load(); }
    catch (x) { setMsg((x as Error).message); }
  }
  async function del(id: string) {
    try { await call(`/api/admin/notice?id=${id}`, { method: "DELETE" }); await load(); } catch (x) { setMsg((x as Error).message); }
  }
  function csv() {
    const q = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["Name", "Email", "Phone", "Joined"], ...members.map((m) => [m.name, m.email, m.phone, new Date(m.joined).toISOString().slice(0, 10)])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(q).join(",")).join("\n")], { type: "text/csv" }));
    a.download = "members.csv"; a.click();
  }

  if (!authed) {
    return (
      <form className="card form" onSubmit={login}>
        <label htmlFor="ap">Admin password<input id="ap" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required /></label>
        <button className="btn gold">Open</button>
        {msg && <p role="alert" className="err">{msg}</p>}
      </form>
    );
  }
  return (
    <div className="admin">
      <form className="card form" onSubmit={send}>
        <h2 className="card-h">Send a notification</h2>
        <label htmlFor="at">Title<input id="at" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required /></label>
        <label htmlFor="ab">Message (optional)<textarea id="ab" rows={3} value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} /></label>
        <button className="btn gold">Send to all members</button>
        {msg && <p role="status" className="muted-d">{msg}</p>}
      </form>
      <div className="card form">
        <h2 className="card-h">Sent notifications</h2>
        {notices.length === 0 && <p className="muted-d">None yet.</p>}
        {notices.map((n) => (
          <div key={n.id} className="arow"><span><b>{n.title}</b><small>{new Date(n.at).toLocaleDateString()}</small></span><button type="button" className="btn" onClick={() => del(n.id)}>Delete</button></div>
        ))}
      </div>
      <div className="card form">
        <h2 className="card-h">Members ({members.length})</h2>
        <button type="button" className="btn" onClick={csv} disabled={!members.length}>Download list (Excel/CSV)</button>
        {members.map((m) => (
          <div key={m.id} className="arow"><span><b>{m.name}</b><small>{[m.email, m.phone].filter(Boolean).join(" · ")}</small></span></div>
        ))}
      </div>
    </div>
  );
}
