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

// Without an API key: read the channel's public "/live" page. It names the live video when one is on air.
async function peek() {
  const r = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}/live`, {
    headers: { "accept-language": "en-US,en;q=0.9", cookie: "CONSENT=YES+1; SOCS=CAI", "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36" },
  });
  if (!r.ok) throw new Error(`page ${r.status}`);
  const html = await r.text();
  const id = (html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/) || [])[1];
  if (id && /"isLiveNow":true/.test(html)) {
    const title = (html.match(/<meta name="title" content="([^"]*)"/) || [])[1] || "";
    return { state: "live", videoId: id, title: title.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"') };
  }
  if (!/ytInitialData|ytInitialPlayerResponse/.test(html)) throw new Error("unexpected page");
  return { state: "none" };
}

async function live(request, env, ctx) {
  const key = env.YOUTUBE_API_KEY;
  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/live", request.url).toString());
  const hit = await cache.match(cacheKey);
  if (hit) return hit;
  let data;
  try { data = key ? await ask(key) : await peek(); } catch { return json({ state: "unknown", reason: "youtube" }); }
  const res = json(data);
  const copy = new Response(res.body, res);
  copy.headers.set("cache-control", `public, max-age=${CACHE_SECONDS}`);
  ctx.waitUntil(cache.put(cacheKey, copy.clone()));
  return copy;
}

// ---------- Members and notices (stored in the MEMBERS key-value store) ----------
const clean = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const phoneDigits = (v) => v.replace(/[^\d+]/g, "");
const rid = () => crypto.randomUUID().replace(/-/g, "");

async function join(request, env) {
  if (!env.MEMBERS) return json({ error: "Sign-up is not ready yet. Please try again later." }, 503);
  let b; try { b = await request.json(); } catch { return json({ error: "Bad request" }, 400); }
  const name = clean(b.name, 80), email = clean(b.email, 120).toLowerCase(), phone = phoneDigits(clean(b.phone, 30));
  if (name.length < 2) return json({ error: "Please enter your name." }, 400);
  if (!email && !phone) return json({ error: "Please enter an email or a phone number." }, 400);
  if (email && !isEmail(email)) return json({ error: "That email does not look right." }, 400);
  if (phone && phone.replace(/\D/g, "").length < 7) return json({ error: "That phone number does not look right." }, 400);
  const keys = [email && `c:${email}`, phone && `c:${phone}`].filter(Boolean);
  let id = null;
  for (const k of keys) { id = await env.MEMBERS.get(k); if (id) break; }
  let member = id ? await env.MEMBERS.get(`m:${id}`, "json") : null;
  const returning = !!member;
  if (!member) { id = rid(); member = { id, name, email, phone, joined: Date.now() }; }
  else { member.name = member.name || name; member.email = member.email || email; member.phone = member.phone || phone; }
  await env.MEMBERS.put(`m:${id}`, JSON.stringify(member));
  for (const k of [member.email && `c:${member.email}`, member.phone && `c:${member.phone}`].filter(Boolean)) await env.MEMBERS.put(k, id);
  return json({ ok: true, returning, name: member.name });
}

async function notices(env) {
  if (!env.MEMBERS) return json({ items: [] });
  const l = await env.MEMBERS.list({ prefix: "n:", limit: 100 });
  const items = (await Promise.all(l.keys.map((k) => env.MEMBERS.get(k.name, "json")))).filter(Boolean)
    .sort((a, b) => b.at - a.at).slice(0, 30);
  return json({ items });
}

async function admin(request, env, path) {
  if (!env.ADMIN_PASSWORD) return json({ error: "Admin is not set up yet." }, 503);
  const given = request.headers.get("authorization") || "";
  const enc = new TextEncoder();
  const [a, c] = await Promise.all(["Bearer " + env.ADMIN_PASSWORD, given].map((x) => crypto.subtle.digest("SHA-256", enc.encode(x))));
  const A = new Uint8Array(a), C = new Uint8Array(c);
  let diff = 0; for (let i = 0; i < A.length; i++) diff |= A[i] ^ C[i];
  if (diff) return json({ error: "Wrong password." }, 401);
  if (!env.MEMBERS) return json({ error: "Storage is not connected yet." }, 503);
  if (path === "/api/admin/members") {
    const out = []; let cursor;
    do {
      const l = await env.MEMBERS.list({ prefix: "m:", cursor, limit: 1000 });
      out.push(...(await Promise.all(l.keys.map((k) => env.MEMBERS.get(k.name, "json")))));
      cursor = l.list_complete ? undefined : l.cursor;
    } while (cursor);
    return json({ items: out.filter(Boolean).sort((x, y) => y.joined - x.joined) });
  }
  if (path === "/api/admin/notice" && request.method === "POST") {
    let b; try { b = await request.json(); } catch { return json({ error: "Bad request" }, 400); }
    const title = clean(b.title, 100), body = clean(b.body, 1000);
    if (!title) return json({ error: "Please write a title." }, 400);
    const at = Date.now();
    await env.MEMBERS.put(`n:${String(at).padStart(14, "0")}`, JSON.stringify({ id: String(at), title, body, at }));
    return json({ ok: true });
  }
  if (path === "/api/admin/notice" && request.method === "DELETE") {
    const id = new URL(request.url).searchParams.get("id") || "";
    if (/^\d+$/.test(id)) await env.MEMBERS.delete(`n:${id.padStart(14, "0")}`);
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}

// Off switch: while the secret SITE_OFFLINE is set (to anything except 0/false/off), every address shows this page.
// Nothing is deleted. Remove the secret and the site is back at once.
const OFFLINE_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Website offline</title>
<style>html,body{height:100%;margin:0}body{display:grid;place-items:center;background:#0d1442;color:#fff;font:16px/1.6 system-ui,sans-serif;text-align:center;padding:24px}
h1{font-size:24px;margin:0 0 8px;color:#f2bb3d}p{margin:0;color:#c9d0f2;max-width:420px}</style></head>
<body><main><h1>Website offline</h1><p>This website is out of service because its hosting plan needs to be upgraded. Please contact the website administrator to upgrade and bring it back online.</p></main></body></html>`;
const isOffline = (env) => !!env.SITE_OFFLINE && !/^(0|false|off|no)$/i.test(String(env.SITE_OFFLINE).trim());

export default {
  async fetch(request, env, ctx) {
    if (isOffline(env)) {
      return new Response(request.method === "HEAD" ? null : OFFLINE_PAGE, {
        status: 503,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "86400" },
      });
    }
    const { pathname } = new URL(request.url);
    if (pathname === "/api/live") return live(request, env, ctx);
    if (pathname === "/api/join" && request.method === "POST") return join(request, env);
    if (pathname === "/api/notices") return notices(env);
    if (pathname.startsWith("/api/admin/")) return admin(request, env, pathname);
    return env.ASSETS.fetch(request);
  },
};
