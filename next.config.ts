import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // CLAUDE.md is our single agent guide; don't let `next dev` re-create AGENTS.md
  agentRules: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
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
