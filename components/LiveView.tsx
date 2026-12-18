"use client";
import { useState } from "react";
import { schedule, site } from "@/data/site";
import { parts } from "@/lib/schedule";
import { useLiveState } from "./LiveStatus";

const embed = `https://www.youtube-nocookie.com/embed/live_stream?channel=${site.channelId}&rel=0&playsinline=1`;

function Player() {
  return (
    <div className="screen">
      <iframe src={embed} title="Live service" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
    </div>
  );
}

function when(ms: number) {
  const mine = new Date(ms).toLocaleString(undefined, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  let church = "";
  if (schedule.timeZone) {
    church = new Date(ms).toLocaleString("en-CA", { timeZone: schedule.timeZone, weekday: "short", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  }
  return { mine, church };
}

export default function LiveView() {
  const { state, now } = useLiveState(1000);
  const [force, setForce] = useState(false);

  if (state === null) return <div className="screen"><div className="count-card"><p className="muted">Checking the schedule…</p></div></div>;

  if (state.kind === "live") {
    return (
      <>
        <p className="live-now"><span className="livebadge big"><i />LIVE NOW</span> {state.current.title}</p>
        <Player />
      </>
    );
  }

  if (state.kind === "none" || force) {
    return (
      <>
        <Player />
        <p className="center muted note-s">
          {state.kind === "none"
            ? "Service times will be announced here. When we are live, the video plays on this page."
            : "If we are not live yet, the video will start when the service begins."}
        </p>
      </>
    );
  }

  const left = parts(state.next.start - now);
  const w = when(state.next.start);
  const units: [number, string][] = [[left.d, "Days"], [left.h, "Hours"], [left.m, "Minutes"], [left.s, "Seconds"]];
  return (
    <div className="count-wrap">
      <div className="count-card">
        <p className="eyebrow">Next live service</p>
        <h2>{state.next.title}</h2>
        <div className="count" role="timer" aria-label={`${left.d} days ${left.h} hours ${left.m} minutes ${left.s} seconds`}>
          {units.map(([n, l]) => (
            <div key={l} className="unit"><b key={n} className="num">{String(n).padStart(2, "0")}</b><span>{l}</span></div>
          ))}
        </div>
        <p className="when">{w.mine} <small>(your time)</small></p>
        {w.church && <p className="when sub">{w.church} (church time)</p>}
        <button type="button" className="btn small" onClick={() => setForce(true)}>Watch the live stream anyway</button>
      </div>
    </div>
  );
}
