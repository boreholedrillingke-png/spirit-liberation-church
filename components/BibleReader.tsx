"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { base, site } from "@/data/site";
import { books } from "@/data/books";
import { loadBook, parseRef, trName, type Tr } from "@/lib/bible";

const OT = 39;
type Hit = { b: number; c: number; v: number; t: string };

function store(k: string, v?: string): string | null {
  try { if (v !== undefined) localStorage.setItem(k, v); return localStorage.getItem(k); } catch { return null; }
}

export default function BibleReader() {
  const [tr, setTr] = useState<Tr>("kjv");
  const [b, setB] = useState(42); // John
  const [c, setC] = useState(1);
  const [hl, setHl] = useState<number | null>(null);
  const [size, setSize] = useState(20);
  const [data, setData] = useState<string[][] | null>(null);
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [cols, setCols] = useState(1);
  const [dir, setDir] = useState<1 | -1>(1);
  const [pickBook, setPickBook] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [busy, setBusy] = useState("");
  const [front, setFront] = useState<"shut" | "opening" | "open">("shut");
  const goLast = useRef(false);
  const spread = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLDivElement>(null);
  const pick = useRef<HTMLDialogElement>(null);
  const find = useRef<HTMLDialogElement>(null);

  // start-up: remembered choices, then a link like /bible/?b=42&c=3&v=16
  useEffect(() => {
    const t = store("slc-tr");
    if (t === "kjv" || t === "web") setTr(t);
    const s = Number(store("slc-size"));
    if (s >= 16 && s <= 30) setSize(s);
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
    loadBook(tr, b, base).then((d) => { if (live) { setData(d); } }).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [tr, b]);

  useEffect(() => { store("slc-pos", `${b}:${c}`); }, [b, c]);

  const chapter = data?.[c - 1] ?? null;

  const measure = useCallback(() => {
    const s = spread.current, f = flow.current;
    if (!s || !f) return;
    const W = f.clientWidth;
    const two = s.clientWidth >= 760;
    setCols(two ? 2 : 1);
    const gap = parseFloat(getComputedStyle(f).columnGap) || 0;
    const n = Math.max(1, Math.round((f.scrollWidth + gap) / ((W - (two ? gap : 0)) / (two ? 2 : 1) + gap)));
    const total = Math.max(1, Math.ceil(n / (two ? 2 : 1)));
    setPages(total);
    setPage((p) => (goLast.current ? (goLast.current = false, total - 1) : Math.min(p, total - 1)));
  }, []);

  useLayoutEffect(() => { measure(); }, [chapter, size, cols, measure]);
  useEffect(() => {
    const s = spread.current;
    if (!s) return;
    const ro = new ResizeObserver(measure);
    ro.observe(s);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  // jump to the page that holds the chosen verse
  useEffect(() => {
    if (hl === null || !chapter) return;
    const f = flow.current, el = document.getElementById(`v${hl}`);
    if (!f || !el) return;
    const W = f.clientWidth, gap = parseFloat(getComputedStyle(f).columnGap) || 0;
    const left = el.getBoundingClientRect().left - f.getBoundingClientRect().left;
    setPage(Math.max(0, Math.floor(left / (W + gap))));
  }, [hl, chapter, pages]);

  const open = (nb: number, nc: number, v: number | null = null, d: 1 | -1 = 1) => {
    setDir(d); setPage(0); setHl(v); setB(nb); setC(nc);
  };
  const next = () => {
    if (page < pages - 1) { setDir(1); setPage(page + 1); return; }
    if (c < books[b][1]) open(b, c + 1);
    else if (b < books.length - 1) open(b + 1, 1);
  };
  const prev = () => {
    if (page > 0) { setDir(-1); setPage(page - 1); return; }
    goLast.current = true;
    if (c > 1) open(b, c - 1, null, -1);
    else if (b > 0) open(b - 1, books[b - 1][1], null, -1);
    else goLast.current = false;
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,dialog")) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });

  const touch = useRef<number | null>(null);

  const changeTr = (t: Tr) => { setTr(t); store("slc-tr", t); setHits(null); };
  const changeSize = (d: number) => { const s = Math.min(30, Math.max(16, size + d)); setSize(s); store("slc-size", String(s)); };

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
  const shift = `translateX(calc(${-page} * (100% + var(--gap))))`;

  return (
    <div className="bible">
      <div className="bar">
        <button type="button" className="bar-b main" onClick={() => { setPickBook(null); pick.current?.showModal(); }} aria-haspopup="dialog">
          {books[b][0]} {c} <span aria-hidden="true">▾</span>
        </button>
        <div className="seg" role="group" aria-label="Translation">
          {(["kjv", "web"] as Tr[]).map((t) => (
            <button key={t} type="button" aria-pressed={tr === t} onClick={() => changeTr(t)} title={trName[t]}>{t.toUpperCase()}</button>
          ))}
        </div>
        <button type="button" className="bar-b" aria-label="Smaller text" onClick={() => changeSize(-2)}>A<small>−</small></button>
        <button type="button" className="bar-b" aria-label="Larger text" onClick={() => changeSize(2)}>A<small>+</small></button>
        <button type="button" className="bar-b" aria-label="Search the Bible" onClick={() => { find.current?.showModal(); }}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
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
        <i className="ribbon" aria-hidden="true" />
        <div
          className="spread" ref={spread} style={{ ["--fs" as string]: `${size}px` }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => { if (touch.current === null) return; const d = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(d) > 50) (d < 0 ? next : prev)(); }}
        >
          <div className="flow-clip">
            <div className="flow" ref={flow} style={{ transform: shift }} key={`${tr}-${b}-${c}`} data-dir={dir}>
              {failed ? <p className="bible-msg">This chapter could not load. Check your internet and try again.</p>
                : !chapter ? <p className="bible-msg">Opening…</p>
                : (
                  <>
                    <h2 className="bk">{books[b][0]}</h2>
                    <p className="chno">Chapter {c}</p>
                    <p className="txt">
                      {chapter.map((t, i) => t ? (
                        <span key={i} id={`v${i + 1}`} className={hl === i + 1 ? "vs on" : "vs"}>
                          {i === 0 ? <span className="dc">{c}</span> : <sup className="vn">{i + 1}</sup>}{t}{" "}
                        </span>
                      ) : null)}
                    </p>
                  </>
                )}
            </div>
          </div>
          {cols === 2 && <i className="crease" aria-hidden="true" />}
          <button type="button" className="turn l" aria-label="Previous page" onClick={prev} />
          <button type="button" className="turn r" aria-label="Next page" onClick={next} />
        </div>
      </div>
      <p className="folio">{page + 1} / {pages} <span>·</span> {trName[tr]}</p>

      <dialog ref={pick} className="pop bible-pop" aria-label="Choose a book" onClick={(e) => { if (e.target === pick.current) pick.current?.close(); }}>
        <div className="pop-in">
          <button type="button" className="x" aria-label="Close" onClick={() => pick.current?.close()}>×</button>
          {pickBook === null ? (
            <>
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
