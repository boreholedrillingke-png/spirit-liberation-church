"use client";
import { useEffect, useState } from "react";

function hms(now: number) {
  const p = new Intl.DateTimeFormat("en-US", { hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(now));
  const g = (k: string) => Number(p.find((x) => x.type === k)?.value);
  return { h: g("hour"), m: g("minute"), s: g("second") };
}

const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

/** A large, soft wall clock that sits behind the Dashboard and shows the viewer's own time. */
export default function WallClock() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const t = now === null ? null : hms(now);
  const sec = t ? t.s * 6 : 0, min = t ? t.m * 6 + t.s / 10 : 0, hr = t ? (t.h % 12) * 30 + t.m / 2 : 0;
  return (
    <div className="bgclock" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <linearGradient id="bgr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe08a" /><stop offset=".5" stopColor="#b9861f" /><stop offset="1" stopColor="#f6d27a" /></linearGradient>
          <radialGradient id="bgf" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#24307f" /><stop offset="1" stopColor="#0b1138" /></radialGradient>
        </defs>
        <circle cx="100" cy="100" r="99" fill="url(#bgr)" />
        <circle cx="100" cy="100" r="92" fill="#1a0f08" />
        <circle cx="100" cy="100" r="89" fill="url(#bgf)" />
        <circle cx="100" cy="100" r="80" fill="none" stroke="#f2bb3d" strokeOpacity=".35" strokeWidth=".8" />
        {Array.from({ length: 60 }, (_, i) => (
          <line key={i} x1="100" y1={i % 5 ? 14 : 12} x2="100" y2={i % 5 ? 17 : 20} stroke="#f2bb3d" strokeWidth={i % 5 ? 0.8 : 2} transform={`rotate(${i * 6} 100 100)`} />
        ))}
        {ROMAN.map((r, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return <text key={r} x={100 + Math.sin(a) * 64} y={100 - Math.cos(a) * 64 + 5} textAnchor="middle" fontFamily="Cinzel, Georgia, serif" fontWeight="700" fontSize="14" fill="#f2bb3d">{r}</text>;
        })}
        <path d="M100 50v30M85 62h30" stroke="#f2bb3d" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" transform="translate(0 -4) scale(1)" />
        <line x1="100" y1="108" x2="100" y2="52" stroke="#fff4d6" strokeWidth="6" strokeLinecap="round" transform={`rotate(${hr} 100 100)`} />
        <line x1="100" y1="110" x2="100" y2="30" stroke="#fff4d6" strokeWidth="3.6" strokeLinecap="round" transform={`rotate(${min} 100 100)`} />
        <line x1="100" y1="118" x2="100" y2="22" stroke="#ff5a43" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${sec} 100 100)`} />
        <circle cx="100" cy="100" r="5.5" fill="#f2bb3d" /><circle cx="100" cy="100" r="2" fill="#0b1138" />
      </svg>
    </div>
  );
}
