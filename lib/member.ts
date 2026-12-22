import { useEffect, useState } from "react";
import { base } from "@/data/site";

export type Notice = { id: string; title: string; body: string; at: number };
const KEY = "slc-member", SEEN = "slc-notices-seen";
const EV = "slc-member-change";

export function getMember(): { name: string } | null {
  try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return null; }
}
export function saveMember(name: string) {
  try { localStorage.setItem(KEY, JSON.stringify({ name })); } catch { /* private mode */ }
  dispatchEvent(new Event(EV));
}
export function leaveMember() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  dispatchEvent(new Event(EV));
}
export function getSeen(): number { try { return Number(localStorage.getItem(SEEN)) || 0; } catch { return 0; } }
export function markSeen(t: number) {
  try { localStorage.setItem(SEEN, String(t)); } catch { /* ignore */ }
  dispatchEvent(new Event(EV));
}

/** The signed-up member on this device (null if none), and the notices with how many are new. */
export function useMember() {
  const [member, setMember] = useState<{ name: string } | null>(null);
  const [items, setItems] = useState<Notice[]>([]);
  const [seen, setSeenState] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => { setMember(getMember()); setSeenState(getSeen()); setReady(true); };
    read();
    addEventListener(EV, read);
    addEventListener("storage", read);
    return () => { removeEventListener(EV, read); removeEventListener("storage", read); };
  }, []);
  useEffect(() => {
    if (!member) return;
    let stop = false;
    const pull = async () => {
      try {
        const r = await fetch(`${base}/api/notices`, { cache: "no-store" });
        if (!r.ok) return;
        const d = await r.json();
        if (!stop && Array.isArray(d.items)) setItems(d.items);
      } catch { /* offline */ }
    };
    pull();
    const id = setInterval(pull, 90000);
    const vis = () => { if (!document.hidden) pull(); };
    document.addEventListener("visibilitychange", vis);
    return () => { stop = true; clearInterval(id); document.removeEventListener("visibilitychange", vis); };
  }, [member]);
  const unread = items.filter((n) => n.at > seen).length;
  return { member, ready, items, unread };
}
