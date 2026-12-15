import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Live" };

export default function Live() {
  return (
    <>
      <h1 className="title">Live service</h1>
      <div className="screen">
        <iframe src={`https://www.youtube-nocookie.com/embed/live_stream?channel=${site.channelId}&rel=0&playsinline=1`}
          title="Live service" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
      <p className="center muted note-s">When we are live, the service plays here. If you see no video, we are not live right now. Watch a past <Link href="/sermons">sermon</Link> instead.</p>
    </>
  );
}
