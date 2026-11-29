import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // CLAUDE.md is our single agent guide; don't let `next dev` re-create AGENTS.md
  agentRules: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  // Mochi's hand-written persona is read with fs at request time; make sure Vercel ships it
  outputFileTracingIncludes: {
    '/api/mochi/*': ['./prompts/**/*'],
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
