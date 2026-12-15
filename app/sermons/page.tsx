import type { Metadata } from "next";
import SermonPlayer, { Video } from "@/components/SermonPlayer";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Sermons" };
export const revalidate = 3600;

const dec = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

async function getVideos(): Promise<Video[]> {
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${site.channelId}`, { next: { revalidate: 3600 } });
    if (!r.ok) return [];
    const xml = await r.text();
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => ({
      id: /<yt:videoId>(.*?)<\/yt:videoId>/.exec(m[1])?.[1] ?? "",
      title: dec(/<title>(.*?)<\/title>/.exec(m[1])?.[1] ?? ""),
      date: /<published>(.*?)<\/published>/.exec(m[1])?.[1] ?? "",
    })).filter((v) => v.id);
  } catch {
    return [];
  }
}

export default async function Sermons() {
  const videos = await getVideos();
  return (
    <>
      <h1 className="title">Sermons</h1>
      <SermonPlayer videos={videos} />
      <p className="center muted">Videos play here on our website. <a href={site.youtube} target="_blank" rel="noopener noreferrer">See all on YouTube</a></p>
    </>
  );
}
