"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { base, nav, site } from "@/data/site";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <header className="hdr">
      <div className="hdr-in">
        <Link href="/" className="brand" aria-label={site.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${base}/logo.jpg`} alt="" width={38} height={38} />
          <span>{site.name}</span>
        </Link>
        <nav className="links" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>{n.label}</Link>
          ))}
        </nav>
        <button className="burger" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
          <i /><i /><i />
        </button>
      </div>
      {open && (
        <div className="panel" onClick={() => setOpen(false)}>
          <nav aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}>{n.label}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
