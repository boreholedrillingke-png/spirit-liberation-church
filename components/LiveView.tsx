"use client";
import { schedule, site } from "@/data/site";
import { parts } from "@/lib/schedule";
import { useLive } from "./LiveStatus";

const embed = (id?: string) =>
  id
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&iv_load_policy=3`
    : `https://www.youtube-nocookie.com/embed/live_stream?channel=${site.channelId}&rel=0&playsinline=1&iv_load_policy=3`;

function Player({ id }: { id?: string }) {
  return (
    <div className="screen">
      <iframe src={embed(id)} title="Live service" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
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
  const { state, now } = useLive(1000);

  if (state === null) return <div className="count-wrap"><div className="count-card"><p className="muted">Checking the schedule…</p></div></div>;

  if (state.kind === "live") {
    return (
      <>
        <p className="live-now"><span className="livebadge big"><i />LIVE NOW</span> {state.title}</p>
        <Player id={state.videoId} />
      </>
    );
  }

  if (state.kind === "waiting") {
    return (
      <div className="count-wrap">
        <div className="count-card">
          <p className="eyebrow">Starting soon</p>
          <h2>{state.title}</h2>
          <p className="muted">We will be live in a moment. This page will start the video by itself.</p>
        </div>
      </div>
    );
  }

  if (state.kind === "none") {
    return (
      <div className="count-wrap">
        <div className="count-card">
          <p className="eyebrow">Live service</p>
          <h2>Times coming soon</h2>
          <p className="muted">Our service times will be announced here. When we go live, the video plays on this page.</p>
        </div>
      </div>
    );
  }

  const left = parts(state.start - now);
  const w = when(state.start);
  const units: [number, string][] = [[left.d, "Days"], [left.h, "Hours"], [left.m, "Minutes"], [left.s, "Seconds"]];
  return (
    <div className="count-wrap">
      <div className="count-card">
        <p className="eyebrow">Next live service</p>
        <h2>{state.title}</h2>
        <div className="count" role="timer" aria-label={`${left.d} days ${left.h} hours ${left.m} minutes ${left.s} seconds`}>
          {units.map(([n, l]) => (
            <div key={l} className="unit"><b key={n} className="num">{String(n).padStart(2, "0")}</b><span>{l}</span></div>
          ))}
        </div>
        <p className="when">{w.mine} <small>(your time)</small></p>
        {w.church && <p className="when sub">{w.church} (church time)</p>}
        <p className="muted">The video appears here when the service begins.</p>
      </div>
    </div>
  );
}
