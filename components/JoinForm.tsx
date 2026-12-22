"use client";
import { useState } from "react";
import { base, site } from "@/data/site";
import { leaveMember, saveMember, useMember } from "@/lib/member";

export default function JoinForm() {
  const { member, ready } = useMember();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [welcome, setWelcome] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const r = await fetch(`${base}/api/join`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, email, phone }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setErr(d.error || "Something went wrong. Please try again."); return; }
      setWelcome(d.returning ? `Welcome back, ${d.name}.` : `Welcome to the family, ${d.name}!`);
      saveMember(d.name);
    } catch {
      setErr("We could not reach the church server. Check your internet and try again.");
    } finally { setBusy(false); }
  }

  if (!ready) return null;
  if (member) {
    return (
      <div className="card form">
        <h2 className="card-h">{welcome || `You are a member, ${member.name}`}</h2>
        <p>Thank you for joining {site.name}. When the church sends a notification, a bell with a red number will show at the top of the site.</p>
        <button type="button" className="btn" onClick={leaveMember}>Not me / sign out on this device</button>
      </div>
    );
  }
  return (
    <form className="card form" onSubmit={submit}>
      <label htmlFor="jn">Your name<input id="jn" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label>
      <label htmlFor="je">Email<input id="je" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" /></label>
      <label htmlFor="jp">Phone number<input id="jp" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="+1 555 123 4567" /></label>
      <p className="muted-d">Give an email, a phone number, or both.</p>
      <button className="btn gold" disabled={busy}>{busy ? "Please wait…" : "Become a member"}</button>
      {err && <p role="alert" className="err">{err}</p>}
    </form>
  );
}
