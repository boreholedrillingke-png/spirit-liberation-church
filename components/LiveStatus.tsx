"use client";
import { useEffect, useState } from "react";
import { schedule } from "@/data/site";
import { liveState, type LiveState } from "@/lib/schedule";

/** Current live state, or null on the server and before the first check in the browser. */
export function useLiveState(everyMs = 1000): { state: LiveState | null; now: number } {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return { state: now === null ? null : liveState(schedule, now), now: now ?? 0 };
}

export function LiveBadge({ className = "" }: { className?: string }) {
  const { state } = useLiveState(15000);
  if (state?.kind !== "live") return null;
  return <span className={`livebadge ${className}`} role="status"><i />LIVE</span>;
}
