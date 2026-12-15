"use client";
import { useState } from "react";
import { site } from "@/data/site";

export default function PrayerForm() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Prayer request from ${name}`);
    location.href = `mailto:${site.email}?subject=${subject}&body=${encodeURIComponent(msg)}`;
    setDone(true);
  }
  return (
    <form className="card form" onSubmit={submit}>
      <label htmlFor="pn">Your name<input id="pn" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label>
      <label htmlFor="pm">Your prayer request<textarea id="pm" rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} required /></label>
      <button className="btn gold">Send by email</button>
      {done && <p className="muted" role="status">Your email app should open with your request. Press send there to deliver it. Our address is {site.email}.</p>}
    </form>
  );
}
