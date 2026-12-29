"use client";
import { useEffect, useRef, useState } from "react";
import { base } from "@/data/site";
import { IphoneSteps } from "./InstallSteps";

type Evt = Event & { prompt: () => Promise<void> };

/** Registers the service worker and offers installation: one tap on Android, clear steps on iPhone. */
export default function AppSetup() {
  const [can, setCan] = useState(false);
  const [ios, setIos] = useState(false);
  const [apk, setApk] = useState(false);
  const [notSafari, setNotSafari] = useState(false);
  const [gone, setGone] = useState(false);
  const ev = useRef<Evt | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(location.origin + base + "/"); setCopied(true); } catch { setCopied(false); }
  };

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch(() => {});
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone;
    if (standalone || /SLCApp/.test(navigator.userAgent)) { document.documentElement.classList.add("in-app"); return; }   // already the app: no install prompts anywhere
    try { if (localStorage.getItem("slc-install-x")) return; } catch {}
    const ua = navigator.userAgent;
    const isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIos(isIos);
    if (/android/i.test(ua) && !/SLCApp/.test(ua)) setApk(true);   // Android browser: offer the real app file
    setNotSafari(isIos && /crios|fxios|edgios|opios|gsa\//i.test(ua));
    const h = (e: Event) => { e.preventDefault(); ev.current = e as Evt; setCan(true); };
    addEventListener("beforeinstallprompt", h);
    addEventListener("appinstalled", () => { setCan(false); setIos(false); });
    return () => removeEventListener("beforeinstallprompt", h);
  }, []);

  if (gone || (!can && !ios && !apk)) return null;
  const dismiss = () => { setGone(true); try { localStorage.setItem("slc-install-x", "1"); } catch {} };
  const click = async () => {
    if (ev.current) { await ev.current.prompt(); ev.current = null; setCan(false); }
    else dlg.current?.showModal();
  };
  return (
    <div className="install">
      {apk
        ? <a className="install-b" href={`${base}/download/Spirit-Liberation-Church.apk`} download style={{ display: "block", textDecoration: "none" }}>Download the Android app</a>
        : <button type="button" className="install-b" onClick={click}>{ios ? "Install on iPhone" : "Install the app"}</button>}
      <button type="button" className="install-x" aria-label="Hide" onClick={dismiss}>×</button>
      <dialog ref={dlg} className="pop" aria-label="Install on iPhone" onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <div className="pop-in">
          <button type="button" className="x" aria-label="Close" onClick={() => dlg.current?.close()}>×</button>
          <h2>Install on iPhone</h2>
          {notSafari && (
            <p className="note">You are not in Safari. Tap <b>Copy link</b>, open <b>Safari</b>, paste the link in the address bar and go.{" "}
              <button type="button" className="btn gold" onClick={copy}>{copied ? "Copied" : "Copy link"}</button></p>
          )}
          <IphoneSteps />
          <p className="center muted-d">Apple has no one-tap button, so it takes these four steps once.</p>
        </div>
      </dialog>
    </div>
  );
}
