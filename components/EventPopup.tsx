"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { base, events } from "@/data/site";

const today = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; };

/** On the day of an event that has a poster, the poster pops up once on the home page. After that day it only lives in Past events. */
export default function EventPopup() {
  const ref = useRef<HTMLDialogElement>(null);
  const [ev, setEv] = useState<(typeof events)[number] | null>(null);
  useEffect(() => {
    const e = events.find((x) => x.poster && x.date === today());
    if (!e) return;
    const key = `slc-poster-${e.date}`;
    try { if (localStorage.getItem(key)) return; } catch {}
    setEv(e);
    const t = setTimeout(() => ref.current?.showModal(), 700);
    return () => clearTimeout(t);
  }, []);
  if (!ev) return null;
  const close = () => { try { localStorage.setItem(`slc-poster-${ev.date}`, "1"); } catch {} ref.current?.close(); };
  return (
    <dialog ref={ref} className="pop poster-pop" aria-label={ev.title} onClose={close} onClick={(e) => { if (e.target === ref.current) close(); }}>
      <div className="pop-in">
        <button type="button" className="x" aria-label="Close" onClick={close}>×</button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="poster" src={`${base}${ev.poster}`} alt={`${ev.title} poster`} />
        <p className="center"><Link href="/events" className="btn gold" onClick={close}>See event details</Link></p>
      </div>
    </dialog>
  );
}
