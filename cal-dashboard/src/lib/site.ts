/**
 * Build-time switches for the public GitHub Pages copy (see scripts/build-pages.ts).
 * The public copy has no server: data comes from JSON files made at build time,
 * and anything that runs Python (refresh, recalculate) is hidden.
 */
export const STATIC_SITE = process.env.NEXT_PUBLIC_STATIC_SITE === '1';
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Risk profiles pre-built for the public copy, at the default budget and horizon. */
export const STATIC_PROFILES = ['conservative', 'balanced', 'growth'] as const;

export const staticDataUrl = (profile: string) => `${BASE_PATH}/data/dashboard-${profile}.json`;
