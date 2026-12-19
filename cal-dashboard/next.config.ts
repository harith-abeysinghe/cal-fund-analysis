import type { NextConfig } from 'next';

// Set by scripts/build-pages.ts for the public GitHub Pages copy.
const staticSite = process.env.NEXT_PUBLIC_STATIC_SITE === '1';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  agentRules: false,
  ...(staticSite && {
    output: 'export',
    // Only .tsx files become pages, so the API routes (route.ts) are left out:
    // they read local files and run Python, which a static site can't do.
    pageExtensions: ['tsx'],
    basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? '',
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
