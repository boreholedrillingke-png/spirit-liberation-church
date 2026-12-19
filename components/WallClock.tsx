"use client";
import { useEffect, useRef, useState } from "react";
import { schedule } from "@/data/site";
import { liveState, parts } from "@/lib/schedule";

function hms(now: number, tz?: string) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(now));
  const g = (k: string) => Number(p.find((x) => x.type === k)?.value);
  return { h: g("hour"), m: g("minute"), s: g("second") };
}

export function Face({ now, tz, size }: { now: number | null; tz?: string; size: number }) {
  const t = now === null ? null : hms(now, tz);
  const sec = t ? t.s * 6 : 0, min = t ? t.m * 6 + t.s / 10 : 0, hr = t ? ((t.h % 12) * 30 + t.m / 2) : 0;
  const roman = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={t ? `Clock ${String(t.h).padStart(2, "0")}:${String(t.m).padStart(2, "0")}` : "Clock"} className="wclock">
      <defs>
        <radialGradient id={`cf${size}`} cx="50%" cy="40%" r="70%"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#f0e2bd" /></radialGradient>
        <linearGradient id={`cr${size}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe08a" /><stop offset=".5" stopColor="#c8902a" /><stop offset="1" stopColor="#f6d27a" /></linearGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill={`url(#cr${size})`} />
      <circle cx="100" cy="100" r="90" fill="#5a3416" />
      <circle cx="100" cy="100" r="86" fill={`url(#cf${size})`} />
      {Array.from({ length: 60 }, (_, i) => (
        <line key={i} x1="100" y1={i % 5 ? 17 : 14} x2="100" y2={i % 5 ? 20 : 22} stroke="#5a3416" strokeWidth={i % 5 ? 1 : 2.2} transform={`rotate(${i * 6} 100 100)`} />
      ))}
      {roman.map((r, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <text key={r} x={100 + Math.sin(a) * 61} y={100 - Math.cos(a) * 61 + 5} textAnchor="middle" fontFamily="Cinzel, Georgia, serif" fontWeight="700" fontSize={size < 90 ? 0 : 13.5} fill="#3b2410">{r}</text>;
      })}
      <g style={{ transition: "none" }}>
        <line x1="100" y1="106" x2="100" y2="52" stroke="#2a1608" strokeWidth="6" strokeLinecap="round" transform={`rotate(${hr} 100 100)`} />
        <line x1="100" y1="108" x2="100" y2="30" stroke="#2a1608" strokeWidth="4" strokeLinecap="round" transform={`rotate(${min} 100 100)`} />
        <line x1="100" y1="116" x2="100" y2="24" stroke="#b3261e" strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${sec} 100 100)`} />
      </g>
      <circle cx="100" cy="100" r="5" fill="#b3261e" /><circle cx="100" cy="100" r="2" fill="#ffe08a" />
    </svg>
  );
}

export default function WallClock() {
  const [now, setNow] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const fmt = (o: Intl.DateTimeFormatOptions, tz?: string) => (now === null ? "" : new Date(now).toLocaleString("en-US", { timeZone: tz, ...o }));
  const next = now === null ? null : liveState(schedule, now);
  const target = next && next.kind !== "none" ? (next.kind === "live" ? null : next.next) : null;
  const left = target && now !== null ? parts(target.start - now) : null;
  return (
    <>
      <button type="button" className="tile clock-tile" onClick={() => dlg.current?.showModal()} aria-label="Open the clock">
        <Face now={now} size={44} />
        <b>{fmt({ hour: "numeric", minute: "2-digit" }) || "Time"}</b>
        <span className="sum">Local time</span>
      </button>
      <dialog ref={dlg} className="pop" aria-label="Clock" onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <div className="pop-in clock-pop">
          <button type="button" className="x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
          <h2>Time</h2>
          <Face now={now} size={220} />
          <p className="bigtime">{fmt({ hour: "numeric", minute: "2-digit", second: "2-digit" })}</p>
          <p className="center muted-d">{fmt({ weekday: "long", month: "long", day: "numeric" })} · your time</p>
          {schedule.timeZone && (
            <p className="center"><b>{fmt({ hour: "numeric", minute: "2-digit", weekday: "short", timeZoneName: "short" }, schedule.timeZone)}</b> <span className="muted-d">church time</span></p>
          )}
          {target && left && (
            <p className="note center">Next service: <b>{target.title}</b> in {left.d > 0 ? `${left.d}d ` : ""}{left.h}h {left.m}m</p>
          )}
        </div>
      </dialog>
    </>
  );
}
