"use client";
import { useMemo, useState } from "react";
import { site } from "@/data/site";

export type Video = { id: string; title: string; date: string };

export default function SermonPlayer({ videos }: { videos: Video[] }) {
  const [current, setCurrent] = useState<string | null>(videos[0]?.id ?? null);
  const [q, setQ] = useState("");
  const list = useMemo(() => videos.filter((v) => v.title.toLowerCase().includes(q.toLowerCase())), [videos, q]);
  const src = current
    ? `https://www.youtube-nocookie.com/embed/${current}?rel=0&playsinline=1`
    : `https://www.youtube-nocookie.com/embed/videoseries?list=UULF${site.channelId.slice(2)}&rel=0&playsinline=1`;
  return (
    <div className="stack">
      <div className="video"><iframe key={src} src={src} title="Sermon video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
      {videos.length > 0 && (
        <>
          <label className="search"><span className="sr">Search sermons</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sermons" />
          </label>
          <div className="grid vids">
            {list.map((v) => (
              <button key={v.id} className="vid" aria-pressed={v.id === current} onClick={() => { setCurrent(v.id); scrollTo({ top: 0, behavior: "smooth" }); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" />
                <b>{v.title}</b>
                <small>{new Date(v.date).toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" })}</small>
              </button>
            ))}
            {list.length === 0 && <p className="muted">No sermons match your search.</p>}
          </div>
        </>
      )}
    </div>
  );
}
