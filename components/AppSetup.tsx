"use client";
import { useEffect, useRef, useState } from "react";
import { base } from "@/data/site";

type Evt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Registers the service worker and shows an "Install app" button where the phone allows it. */
export default function AppSetup() {
  const [can, setCan] = useState(false);
  const [ios, setIos] = useState(false);
  const [help, setHelp] = useState(false);
  const [gone, setGone] = useState(false);
  const ev = useRef<Evt | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {});
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone;
    if (standalone) return;
    try { if (localStorage.getItem("slc-install-x")) return; } catch {}
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setIos(isIos);
    const h = (e: Event) => { e.preventDefault(); ev.current = e as Evt; setCan(true); };
    addEventListener("beforeinstallprompt", h);
    addEventListener("appinstalled", () => { setCan(false); setIos(false); });
    return () => removeEventListener("beforeinstallprompt", h);
  }, []);

  if (gone || (!can && !ios)) return null;
  const dismiss = () => { setGone(true); try { localStorage.setItem("slc-install-x", "1"); } catch {} };
  const click = async () => {
    if (ev.current) { await ev.current.prompt(); ev.current = null; setCan(false); }
    else setHelp((v) => !v);
  };
  return (
    <div className="install">
      <button type="button" className="install-b" onClick={click}>Install the app</button>
      <button type="button" className="install-x" aria-label="Hide" onClick={dismiss}>×</button>
      {help && <p>On iPhone: tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>.</p>}
    </div>
  );
}
