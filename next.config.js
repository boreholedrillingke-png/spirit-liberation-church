// STATIC_EXPORT=1, or building on Cloudflare, makes plain static files in the "out" folder.
// Nothing set builds as a normal Next.js site (Vercel).
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
/** @type {import("next").NextConfig} */
module.exports = {
  reactStrictMode: true,
  images: { unoptimized: true },
  ...(base || process.env.STATIC_EXPORT || process.env.WORKERS_CI || process.env.CF_PAGES ? { output: "export", trailingSlash: true } : {}),
  ...(base ? { basePath: base } : {}),
};
