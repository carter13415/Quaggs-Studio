import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components ("use cache") are off on purpose: OpenNext does not fully support them on
  // Cloudflare yet and pages hung in the Workers runtime. Public data is cached with unstable_cache
  // in src/lib/data/public.ts instead. Partial Prefetching requires Cache Components, so it is off too.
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
