"use client";
import { useEffect, useState } from "react";
import { schedule } from "@/data/site";
import { liveState } from "@/lib/schedule";
import { useYoutubeFeed } from "@/lib/ytfeed";

export type Live =
  | { kind: "none" }
  | { kind: "live"; title: string; videoId?: string }
  | { kind: "waiting"; title: string }
  | { kind: "upcoming"; title: string; start: number };

/** Combines YouTube's answer (when available) with the schedule in data/site.ts. */
export function useLive(everyMs = 1000): { state: Live | null; now: number } {
  const [now, setNow] = useState<number | null>(null);
  const feed = useYoutubeFeed();
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  if (now === null) return { state: null, now: 0 };

  if (feed.state === "live") return { state: { kind: "live", title: feed.title || "Live service", videoId: feed.videoId }, now };

  const sched = liveState(schedule, now);
  const known = feed.state !== "unknown";
  if (sched.kind === "live") {
    // YouTube says nobody is streaming yet: do not show an empty player
    return { state: known ? { kind: "waiting", title: sched.current.title } : { kind: "live", title: sched.current.title }, now };
  }
  const options: { title: string; start: number }[] = [];
  if (sched.kind === "upcoming") options.push({ title: sched.next.title, start: sched.next.start });
  if (feed.state === "upcoming" && feed.startsAt) {
    if (feed.startsAt <= now) return { state: { kind: "waiting", title: feed.title || "Live service" }, now };
    options.push({ title: feed.title || "Live service", start: feed.startsAt });
  }
  options.sort((a, b) => a.start - b.start);
  return { state: options[0] ? { kind: "upcoming", ...options[0] } : { kind: "none" }, now };
}

export function LiveBadge({ className = "" }: { className?: string }) {
  const { state } = useLive(15000);
  if (state?.kind !== "live") return null;
  return <span className={`livebadge ${className}`} role="status"><i />LIVE</span>;
}
