import type { NextConfig } from "next";

const siteVersion =
  process.env.NEXT_PUBLIC_SITE_VERSION === "concept2" ? "concept2" : "concept4";

const nextConfig: NextConfig = {
  distDir: process.env.VERCEL
    ? ".next"
    : siteVersion === "concept2"
      ? ".next-v2"
      : ".next-v1",
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
