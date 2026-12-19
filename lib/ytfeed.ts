import { useEffect, useSyncExternalStore } from "react";
import { base } from "@/data/site";

export type Feed = { state: "unknown" | "none" | "live" | "upcoming"; videoId?: string; title?: string; startsAt?: number };

const idle: Feed = { state: "unknown" };
let feed: Feed = idle;
const subs = new Set<() => void>();
let started = false;

function start() {
  if (started) return;
  started = true;
  const pull = async () => {
    try {
      const r = await fetch(`${base}/api/live`, { cache: "no-store" });
      if (!r.ok) return;
      const d = (await r.json()) as Feed;
      if (d && typeof d.state === "string") { feed = d; subs.forEach((f) => f()); }
    } catch { /* offline or no server part: keep the schedule */ }
  };
  pull();
  setInterval(pull, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pull(); });
}

/** What YouTube says right now, refreshed every minute. "unknown" means the site could not ask. */
export function useYoutubeFeed(): Feed {
  useEffect(start, []);
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => feed, () => idle);
}
