// STATIC_EXPORT=1 builds plain static files (Cloudflare Pages, any static host).
// Nothing set builds as a normal Next.js site (Vercel).
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
/** @type {import("next").NextConfig} */
module.exports = {
  reactStrictMode: true,
  images: { unoptimized: true },
  ...(base || process.env.STATIC_EXPORT ? { output: "export", trailingSlash: true } : {}),
  ...(base ? { basePath: base } : {}),
};
