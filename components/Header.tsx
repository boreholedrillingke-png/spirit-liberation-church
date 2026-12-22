"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { base, menuGroups, menuTop, site } from "@/data/site";
import Icon from "./Icon";
import { LiveBadge } from "./LiveStatus";
import NoticeBell from "./NoticeBell";

export default function Header() {
  const path = usePathname().replace(/(.)\/$/, "$1");
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => { setOpen(false); setClosing(false); }, 220);
  }, []);

  useEffect(() => { setOpen(false); setClosing(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open, close]);

  const active = (h: string) => (h === "/" ? path === "/" : path === h || path.startsWith(h + "/"));
  let i = 0;
  const idx = () => ({ "--i": i++ }) as React.CSSProperties;

  return (
    <header className="hdr">
      <div className="hdr-in">
        <Link href="/" className="brand" aria-label={site.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${base}/logo.jpg`} alt="" width={38} height={38} />
          <span>{site.name}</span>
        </Link>
        <LiveBadge />
        <NoticeBell />
        <button className={`menu-btn${open && !closing ? " is-open" : ""}`} aria-expanded={open} aria-controls="menu-sheet" onClick={() => (open ? close() : setOpen(true))}>
          <span className="menu-ic" aria-hidden="true"><i /><i /><i /></span>
          <span className="menu-tx">Menu</span>
        </button>
      </div>
      {open && (
        <div className={`scrim${closing ? " out" : ""}`} onClick={close}>
          <nav id="menu-sheet" className="sheet" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            <Link href={menuTop.href} className="m-top rise" style={idx()} aria-current={active(menuTop.href) ? "page" : undefined}>
              <i className="ico"><Icon name={menuTop.icon} /></i>
              <span><b>{menuTop.label}</b><small>{menuTop.sub}</small></span>
              <em aria-hidden="true">›</em>
            </Link>
            {menuGroups.map((g) => (
              <section key={g.title} className={`m-group${g.small ? " small" : ""}`} style={{ "--n": g.items.length } as React.CSSProperties}>
                <h3 className="rise" style={idx()}>{g.title}</h3>
                <div className="m-grid">
                  {g.items.map((it) => (
                    <Link key={it.href} href={it.href} className="m-item rise" style={idx()} aria-current={active(it.href) ? "page" : undefined}>
                      <i className="ico"><Icon name={it.icon} /></i>
                      <span>{it.label}</span>
                      {it.href === "/live" && <LiveBadge className="mini" />}
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
