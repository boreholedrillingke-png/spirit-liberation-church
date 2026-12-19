// Small server part of the site. It answers /api/live by asking YouTube whether the church is live right now.
// Everything else is served from the built site files.
const CHANNEL_ID = "UCwJw2N29bglYcJ369Np0snw";
const CACHE_SECONDS = 45;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function ask(key) {
  // the channel's "live streams" list: live now, scheduled, and past
  const list = `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=8&playlistId=UULV${CHANNEL_ID.slice(2)}&key=${key}`;
  const l = await fetch(list);
  if (!l.ok) throw new Error(`list ${l.status}`);
  const ids = ((await l.json()).items || []).map((i) => i.contentDetails.videoId).filter(Boolean);
  if (!ids.length) return { state: "none" };
  const v = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,liveStreamingDetails&id=${ids.join(",")}&key=${key}`);
  if (!v.ok) throw new Error(`videos ${v.status}`);
  const items = (await v.json()).items || [];
  const live = items.find((i) => i.snippet.liveBroadcastContent === "live");
  if (live) return { state: "live", videoId: live.id, title: live.snippet.title };
  const soon = items
    .filter((i) => i.snippet.liveBroadcastContent === "upcoming" && i.liveStreamingDetails?.scheduledStartTime)
    .sort((a, b) => Date.parse(a.liveStreamingDetails.scheduledStartTime) - Date.parse(b.liveStreamingDetails.scheduledStartTime))[0];
  if (soon) return { state: "upcoming", videoId: soon.id, title: soon.snippet.title, startsAt: Date.parse(soon.liveStreamingDetails.scheduledStartTime) };
  return { state: "none" };
}

async function live(request, env, ctx) {
  const key = env.YOUTUBE_API_KEY;
  if (!key) return json({ state: "unknown", reason: "no-key" });
  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/live", request.url).toString());
  const hit = await cache.match(cacheKey);
  if (hit) return hit;
  let data;
  try { data = await ask(key); } catch { return json({ state: "unknown", reason: "youtube" }); }
  const res = json(data);
  const copy = new Response(res.body, res);
  copy.headers.set("cache-control", `public, max-age=${CACHE_SECONDS}`);
  ctx.waitUntil(cache.put(cacheKey, copy.clone()));
  return copy;
}

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/live") return live(request, env, ctx);
    return env.ASSETS.fetch(request);
  },
};
