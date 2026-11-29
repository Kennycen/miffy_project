import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // CLAUDE.md is our single agent guide. `next dev` writes AGENTS.md when `agentRules` or
  // `experimental.agentFeedback` is on; keep both off.
  agentRules: false,
  cacheComponents: true,
  // Miffy's hand-written persona is read with fs at request time; make sure Vercel ships it
  outputFileTracingIncludes: {
    '/api/miffy/*': ['./prompts/**/*'],
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
