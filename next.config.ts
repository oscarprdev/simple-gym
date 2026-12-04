import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Every route sits behind a session redirect, which the dev-only instant validator cannot render through.
    instantInsights: { validationLevel: "manual-warning" },
  },
  cacheComponents: true,
  // Dev-only: keep the indicator off the fixed bottom nav (top-left has no tap targets).
  devIndicators: { position: "top-left" },
  partialPrefetching: true,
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
