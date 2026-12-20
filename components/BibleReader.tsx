"use client";
import { PageFlip } from "page-flip";
import { useCallback, useEffect, useRef, useState } from "react";
import { base, site } from "@/data/site";
import { books } from "@/data/books";
import { loadBook, parseRef, trName, type Tr } from "@/lib/bible";

const OT = 39;

// soft paper-rustle made in the browser, so it works offline and needs no sound file
function makeRustle(ctx: AudioContext, dir: number) {
  const dur = 0.62, n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const swell = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 1.6);
    const crackle = Math.random() > 0.993 ? 1.6 : 1;
    const x = (Math.random() * 2 - 1) * crackle;
    lp += (x - lp) * 0.55; // soften the hiss
    d[i] = lp * swell * (0.45 + 0.55 * Math.random());
  }
  const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = dir > 0 ? 1 : 0.92;
  const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1100;
  const bp = ctx.createBiquadFilter(); bp.type = "peaking"; bp.frequency.value = 4200; bp.gain.value = 5; bp.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = 0.32;
  src.connect(hp); hp.connect(bp); bp.connect(g); g.connect(ctx.destination);
  src.start();
}
type Hit = { b: number; c: number; v: number; t: string };

function store(k: string, v?: string): string | null {
  try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; }
}
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function chapterHtml(name: string, from: number, to: number, book: string[][], hl: number | null, real: boolean) {
  let out = `<h2 class="bk">${esc(name)}</h2>`;
  for (let cc = from; cc <= to; cc++) {
    const verses = book[cc - 1];
    const body = verses.map((t, i) => {
      const id = cc === from ? `v${i + 1}` : `c${cc}v${i + 1}`;
      const on = cc === from && hl === i + 1;
      const big = i === 0 && (!real || cc === 1);
      return t ? `<span id="${id}" class="${on ? "vs on" : "vs"}">${big ? `<span class="dc">${cc}</span>` : `<sup class="vn">${i + 1}</sup>`}${esc(t)} </span>` : "";
    }).join("");
    out += `${real ? `<p class="chno">Chapter ${cc}</p>` : ""}<p class="txt">${body}</p>`;
  }
  return out;
}

export default function BibleReader() {
  const [tr, setTr] = useState<Tr>("kjv");
  const [b, setB] = useState(42); // John
  const [c, setC] = useState(1);
  const [hl, setHl] = useState<number | null>(null);
  const [size, setSize] = useState(12);
  const [data, setData] = useState<string[][] | null>(null);
  const [failed, setFailed] = useState(false);
  const lastCh = useRef(1);
  const [cur, setCur] = useState(0);
  const [total, setTotal] = useState(1);
  const [two, setTwo] = useState(false);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [pickBook, setPickBook] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [busy, setBusy] = useState("");
  const [front, setFront] = useState<"shut" | "opening" | "open">("shut");
  const [bm, setBm] = useState<{ b: number; c: number } | null>(null);
  const goLast = useRef(false);
  const audio = useRef<AudioContext | null>(null);
  const [snd, setSnd] = useState(true);
  const sndRef = useRef(true);
  useEffect(() => { if (store("slc-snd") === "0") { setSnd(false); sndRef.current = false; } }, []);
  const wake = () => {
    try {
      const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audio.current) audio.current = new A();
      if (audio.current.state === "suspended") void audio.current.resume();
    } catch { /* no sound available */ }
  };
  const toggleSound = () => { const v = !snd; setSnd(v); sndRef.current = v; store("slc-snd", v ? "1" : "0"); if (v) { wake(); } };
  const stage = useRef<HTMLDivElement>(null);
  const pf = useRef<PageFlip | null>(null);
  const pick = useRef<HTMLDialogElement>(null);
  const find = useRef<HTMLDialogElement>(null);
  const mark = useRef<HTMLDialogElement>(null);

  // start-up: remembered choices, then a link like /bible/?b=42&c=3&v=16
  useEffect(() => {
    const t = store("slc-tr");
    if (t === "kjv" || t === "web") setTr(t);
    const mm = store("slc-bm")?.match(/^(\d+):(\d+)$/);
    if (mm && Number(mm[1]) < books.length) setBm({ b: Number(mm[1]), c: Number(mm[2]) });
    const s = Number(store("slc-size"));
    if (s >= 8 && s <= 30) setSize(s);
    const p = new URLSearchParams(location.search);
    const pb = Number(p.get("b")), pc = Number(p.get("c")), pv = Number(p.get("v"));
    if (p.has("b") && pb >= 0 && pb < books.length) {
      setFront("open");
      setB(pb); setC(Math.min(Math.max(pc || 1, 1), books[pb][1])); setHl(pv || null);
    } else {
      const r = store("slc-pos");
      const m = r?.match(/^(\d+):(\d+)$/);
      if (m && Number(m[1]) < books.length) { setB(Number(m[1])); setC(Number(m[2])); }
    }
  }, []);

  useEffect(() => {
    let live = true;
    setFailed(false);
    loadBook(tr, b, base).then((d) => { if (live) setData(d); }).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [tr, b]);

  useEffect(() => { store("slc-pos", `${b}:${c}`); }, [b, c]);

  useEffect(() => {
    document.body.classList.add("bible-full");
    return () => document.body.classList.remove("bible-full");
  }, []);

  // size of the area the book may use
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const read = () => setBox({ w: Math.floor(el.clientWidth), h: Math.floor(el.clientHeight) });
    read();
    const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(read, 150); });
    ro.observe(el);
    return () => { clearTimeout(t); ro.disconnect(); };
  }, []);

  const chapter = data?.[c - 1] ?? null;

  // build the real, bendable pages for this chapter
  useEffect(() => {
    const host = stage.current;
    if (!host || !box || !chapter || box.w < 200 || box.h < 200) return;
    const isTwo = box.w >= 760;
    const pageH = box.w >= 760 ? box.h : box.h - 84;
    const real = !isTwo;
    const pageW = isTwo ? Math.min(Math.floor(box.w / 2) - 1, Math.floor(pageH * 0.84)) : box.w - 82;
    const padX = isTwo ? 22 : 13, padT = isTwo ? 28 : 16, padB = isTwo ? 22 : 14;
    const cw = pageW - padX * 2, ch = pageH - padT - padB;
    const cpp = 2;
    let last = c, chars = 0;
    while (last <= (data?.length ?? 0)) {
      chars += (data![last - 1] || []).join("").length;
      if (chars >= 14000 || last >= (data?.length ?? 0)) break;
      last++;
    }
    lastCh.current = last;
    const html = chapterHtml(books[b][0], c, last, data!, hl, real);
    const fc = real ? "flow real" : "flow";
    const gap = (isTwo ? 16 : 13) + ((cw - (isTwo ? 16 : 13)) % 2), colW = Math.floor((cw - gap) / 2), stride = colW + gap;
    const flowStyle = `width:${cw}px;height:${ch}px;column-width:${colW}px;column-gap:${gap}px;column-rule:${isTwo ? "1px solid #b8995a66" : "1px solid #111"};column-count:auto;font-size:${size}px`;

    // measure how many pages the chapter needs
    const m = document.createElement("div");
    m.className = "bk-measure";
    m.innerHTML = `<div class="${fc}" style="${flowStyle}">${html}</div>`;
    host.appendChild(m);
    const mf = m.firstElementChild as HTMLElement;
    const cols = Math.max(1, Math.round((mf.scrollWidth + gap) / stride));
    const n = Math.ceil(cols / cpp);
    let vcol = 0;
    if (hl !== null) {
      const v = m.querySelector(`#v${hl}`) as HTMLElement | null;
      if (v) vcol = Math.max(0, Math.floor(Math.floor((v.getBoundingClientRect().left - mf.getBoundingClientRect().left + 2) / stride) / cpp));
    }
    m.remove();
    const count = isTwo && n % 2 ? n + 1 : n;

    const pages: HTMLElement[] = [];
    for (let k = 0; k < count; k++) {
      const pg = document.createElement("div");
      pg.className = `pg ${isTwo ? (k % 2 ? "r" : "l") : "o"}`;
      pg.dataset.density = "soft";
      pg.innerHTML = k < n
        ? `<div class="pg-in" style="padding:${padT}px ${padX}px ${padB}px"><span class="rh">${esc(books[b][0])} ${c}</span><div class="pg-clip" style="width:${cw}px;height:${ch}px"><div class="${fc}" style="${flowStyle};transform:translateX(${-k * cpp * stride}px)">${html}</div></div><span class="pn">${k + 1}</span></div>`
        : `<div class="pg-in"></div>`;
      pages.push(pg);
    }
    let start = hl !== null ? vcol : goLast.current ? count - 1 : 0;
    goLast.current = false;
    if (isTwo) start -= start % 2;
    start = Math.min(start, count - 1);

    const el = document.createElement("div");
    el.className = `bk-pf ${isTwo ? "two" : "one"}`;
    host.appendChild(el);
    const flipper = new PageFlip(el, {
      width: pageW, height: pageH, size: "fixed" as never, startPage: start, drawShadow: true, flippingTime: 1000,
      usePortrait: true, maxShadowOpacity: 0.6, showCover: false, mobileScrollSupport: false, useMouseEvents: true,
      swipeDistance: 25, showPageCorners: true, autoSize: true,
    });
    flipper.loadFromHTML(pages);
    flipper.on("flip", (e) => setCur(Number(e.data)));
    flipper.on("changeState", (e) => {
      if (e.data === "flipping" && sndRef.current && audio.current) { try { makeRustle(audio.current, 1); } catch { /* ignore */ } }
    });
    pf.current = flipper;
    setTwo(isTwo); setTotal(count); setCur(start);
    return () => { pf.current = null; try { flipper.destroy(); } catch {} };
  }, [chapter, box, size, b, c, hl, tr]);

  const lastIdx = () => total - (two ? 2 : 1);
  const open = (nb: number, nc: number, v: number | null = null) => { setHl(v); setB(nb); setC(nc); };
  const next = () => {
    const f = pf.current;
    if (f && cur < lastIdx()) { f.flipNext("top" as never); return; }
    if (lastCh.current < books[b][1]) open(b, lastCh.current + 1);
    else if (b < books.length - 1) open(b + 1, 1);
  };
  const prev = () => {
    const f = pf.current;
    if (f && cur > 0) { f.flipPrev("top" as never); return; }
    if (c > 1) { goLast.current = true; open(b, c - 1); }
    else if (b > 0) { goLast.current = true; open(b - 1, books[b - 1][1]); }
  };
  // a quick finger tap turns the page (the flip engine only reacts to a held finger or a swipe)
  const tapAt = useRef<{ x: number; y: number; t: number } | null>(null);
  const onTap = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = tapAt.current; tapAt.current = null;
    if (!d || e.pointerType === "mouse") return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || Date.now() - d.t > 350) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX < r.left + r.width * 0.38) prevRef.current(); else nextRef.current();
  };
  const nextRef = useRef(next), prevRef = useRef(prev);
  nextRef.current = next; prevRef.current = prev;

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,dialog")) return;
      if (e.key === "ArrowRight") nextRef.current();
      if (e.key === "ArrowLeft") prevRef.current();
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  const changeTr = (t: Tr) => { setTr(t); store("slc-tr", t); setHits(null); };
  const changeSize = (d: number) => { const s = Math.min(26, Math.max(8, size + d)); setSize(s); store("slc-size", String(s)); };

  const run = async (text: string) => {
    setQ(text);
    setHits(null);
    if (text.trim().length < 3 || parseRef(text)) return;
    setBusy("Opening the Bible for search…");
    try {
      const words = text.toLowerCase().split(/\s+/).filter(Boolean);
      const all = await Promise.all(books.map((_, i) => loadBook(tr, i, base)));
      const out: Hit[] = [];
      outer: for (let i = 0; i < all.length; i++)
        for (let ci = 0; ci < all[i].length; ci++)
          for (let vi = 0; vi < all[i][ci].length; vi++) {
            const t = all[i][ci][vi];
            const low = t.toLowerCase();
            if (t && words.every((w) => low.includes(w))) { out.push({ b: i, c: ci + 1, v: vi + 1, t }); if (out.length >= 60) break outer; }
          }
      setHits(out);
    } catch { setBusy("The search could not load. Check your internet and try again."); return; }
    setBusy("");
  };

  const ref = parseRef(q);
  const go = (nb: number, nc: number, v: number | null) => { find.current?.close(); pick.current?.close(); open(nb, nc, v); };
  const openBook = () => {
    if (front !== "shut") return;
    setFront("opening");
    setTimeout(() => setFront("open"), 950);
  };
  void useCallback;

  return (
    <div className="bible">
      <div className="bar">
        <a className="bar-b bar-home" href={`${base}/`} aria-label="Back to the church website">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" /></svg>
        </a>
        <button type="button" className="bar-b main" onClick={() => { setPickBook(null); pick.current?.showModal(); }} aria-haspopup="dialog">
          {books[b][0]} {c} <span aria-hidden="true">▾</span>
        </button>
        <div className="seg" role="group" aria-label="Translation">
          {(["kjv", "web"] as Tr[]).map((t) => (
            <button key={t} type="button" aria-pressed={tr === t} onClick={() => changeTr(t)} title={trName[t]}>{t.toUpperCase()}</button>
          ))}
        </div>
        <button type="button" className="bar-b" aria-label="Smaller text" onClick={() => changeSize(-1)}>A<small>−</small></button>
        <button type="button" className="bar-b" aria-label="Larger text" onClick={() => changeSize(1)}>A<small>+</small></button>
        <button type="button" className="bar-b" aria-label="Search the Bible" onClick={() => { find.current?.showModal(); }}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        </button>
        <button type="button" className="bar-b bar-bm" aria-label="Bookmark" onClick={() => mark.current?.showModal()}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill={bm ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
        </button>
        <button type="button" className="bar-b" aria-label={snd ? "Turn page sound off" : "Turn page sound on"} aria-pressed={snd} onClick={toggleSound}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" />{snd ? <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}</svg>
        </button>
      </div>

      <div className="cover">
        {front !== "open" && (
          <button type="button" className={`front${front === "opening" ? " swing" : ""}`} onClick={openBook} aria-label="Open the Bible">
            <span className="f-rule" aria-hidden="true" />
            <svg className="f-cross" viewBox="0 0 60 80" aria-hidden="true"><path d="M26 2h8v24h22v8H34v44h-8V34H4v-8h22z" fill="currentColor" /></svg>
            <span className="f-title">Holy Bible</span>
            <span className="f-sub">King James Version<br />World English Bible</span>
            <span className="f-church">{site.name}</span>
            <span className="f-open">Tap to open</span>
          </button>
        )}
        <button type="button" className={`ribbon${bm ? (bm.b === b && bm.c === c ? " here" : " set") : ""}`} aria-label="Bookmark" onClick={() => mark.current?.showModal()}><i /></button>
        <div className="stage" ref={stage} onPointerDown={(e) => { wake(); tapAt.current = { x: e.clientX, y: e.clientY, t: Date.now() }; }} onPointerUp={onTap}>
          {failed && <p className="bible-msg">This chapter could not load. Check your internet and try again.</p>}
        </div>
        <div className="folio">
        <button type="button" className="fbtn" aria-label="Previous page" onClick={prev}>‹</button>
        <span>{Math.min(cur + 1, total)}{two && cur + 2 <= total ? `–${cur + 2}` : ""} / {total} <i>·</i> {trName[tr]}</span>
        <button type="button" className="fbtn" aria-label="Next page" onClick={next}>›</button>
        </div>
      </div>

      <dialog ref={pick} className="pop bible-pop" aria-label="Choose a book" onClick={(e) => { if (e.target === pick.current) pick.current?.close(); }}>
        <div className="pop-in">
          <button type="button" className="x" aria-label="Close" onClick={() => pick.current?.close()}>×</button>
          {pickBook === null ? (
            <>
              <div className="seg dlg-seg" role="group" aria-label="Translation">
                {(["kjv", "web"] as Tr[]).map((t) => (
                  <button key={t} type="button" aria-pressed={tr === t} onClick={() => changeTr(t)}>{t === "kjv" ? "King James" : "World English"}</button>
                ))}
              </div>
              <h2>Choose a book</h2>
              <h3 className="grp">Old Testament</h3>
              <div className="bgrid">{books.slice(0, OT).map(([n], i) => <button key={n} type="button" onClick={() => setPickBook(i)}>{n}</button>)}</div>
              <h3 className="grp">New Testament</h3>
              <div className="bgrid">{books.slice(OT).map(([n], i) => <button key={n} type="button" onClick={() => setPickBook(i + OT)}>{n}</button>)}</div>
            </>
          ) : (
            <>
              <h2>{books[pickBook][0]}</h2>
              <button type="button" className="back" onClick={() => setPickBook(null)}>‹ All books</button>
              <div className="cgrid">{Array.from({ length: books[pickBook][1] }, (_, i) => (
                <button key={i} type="button" onClick={() => go(pickBook, i + 1, null)}>{i + 1}</button>
              ))}</div>
            </>
          )}
        </div>
      </dialog>

      <dialog ref={mark} className="pop bible-pop" aria-label="Bookmark" onClick={(e) => { if (e.target === mark.current) mark.current?.close(); }}>
        <div className="pop-in">
          <button type="button" className="x" aria-label="Close" onClick={() => mark.current?.close()}>×</button>
          <h2>Bookmark</h2>
          <p className="center muted-d">The ribbon keeps your place, like the ribbon in a real Bible.</p>
          <button type="button" className="btn gold block" onClick={() => { const v = { b, c }; setBm(v); store("slc-bm", `${b}:${c}`); mark.current?.close(); }}>Mark my place: {books[b][0]} {c}</button>
          {bm && !(bm.b === b && bm.c === c) && (
            <button type="button" className="btn block" onClick={() => { mark.current?.close(); open(bm.b, bm.c); }}>Go to my bookmark: {books[bm.b][0]} {bm.c}</button>
          )}
          {bm && <button type="button" className="back" onClick={() => { setBm(null); try { localStorage.removeItem("slc-bm"); } catch {} mark.current?.close(); }}>Remove bookmark</button>}
        </div>
      </dialog>

      <dialog ref={find} className="pop bible-pop" aria-label="Search the Bible" onClick={(e) => { if (e.target === find.current) find.current?.close(); }}>
        <div className="pop-in">
          <button type="button" className="x" aria-label="Close" onClick={() => find.current?.close()}>×</button>
          <h2>Search the Bible</h2>
          <input id="bible-q" className="bsearch" type="search" placeholder="John 3:16  or  a word like “shepherd”" value={q} onChange={(e) => run(e.target.value)} autoComplete="off" />
          {ref && (
            <button type="button" className="hit go" onClick={() => go(ref.b, ref.c, ref.v ?? null)}>
              Go to <b>{books[ref.b][0]} {ref.c}{ref.v ? `:${ref.v}` : ""}</b> ›
            </button>
          )}
          {busy && <p className="muted-d center">{busy}</p>}
          {hits && hits.length === 0 && <p className="muted-d center">No verses found.</p>}
          {hits && hits.length > 0 && <p className="muted-d">{hits.length >= 60 ? "First 60 results" : `${hits.length} result${hits.length > 1 ? "s" : ""}`} in {trName[tr]}</p>}
          {hits?.map((h) => (
            <button key={`${h.b}.${h.c}.${h.v}`} type="button" className="hit" onClick={() => go(h.b, h.c, h.v)}>
              <b>{books[h.b][0]} {h.c}:{h.v}</b><span>{h.t}</span>
            </button>
          ))}
        </div>
      </dialog>
    </div>
  );
}
