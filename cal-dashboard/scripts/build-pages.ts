/**
 * Builds the public, read-only GitHub Pages copy of the dashboard into `out/`.
 *
 *   node scripts/build-pages.ts        (or: npm run build:pages)
 *
 * Expects one analysis per risk profile, made without personal holdings:
 *   python -m src.main analyze --no-portfolio --risk-profile <p> --output-dir output/pages/<p>
 *
 * GitHub Pages only serves files, so next.config.ts leaves the API routes
 * (which read files and run Python) out of this build.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { buildDashboardData } from '../src/lib/dashboardData.ts';

const PROFILES = ['conservative', 'balanced', 'growth'];
const DASHBOARD_DIR = path.resolve(import.meta.dirname, '..');
const REPO_ROOT = path.resolve(DASHBOARD_DIR, '..');
const NAV_PATH = path.join(REPO_ROOT, 'data', 'nav_history.csv');
const ANALYSIS_ROOT = path.join(REPO_ROOT, 'output', 'pages');
const PUBLIC_DATA_DIR = path.join(DASHBOARD_DIR, 'public', 'data');
const BASE_PATH = process.env.PAGES_BASE_PATH ?? '/cal-fund-analysis';

function fail(message: string): never {
  console.error(`build-pages: ${message}`);
  process.exit(1);
}

function exportData(): void {
  fs.rmSync(PUBLIC_DATA_DIR, { recursive: true, force: true });
  fs.mkdirSync(PUBLIC_DATA_DIR, { recursive: true });
  for (const profile of PROFILES) {
    const analysisPath = path.join(ANALYSIS_ROOT, profile, 'analysis.json');
    const data = buildDashboardData(NAV_PATH, analysisPath);
    if (!data.analysis) fail(`${profile}: ${data.analysisError ?? 'no analysis'} (${analysisPath})`);
    // The site is public: never publish personal holdings.
    if (data.analysis.current_portfolio || data.analysis.starting_value_lkr > 0) {
      fail(`${profile}: analysis includes personal holdings. Re-run it with --no-portfolio.`);
    }
    fs.writeFileSync(path.join(PUBLIC_DATA_DIR, `dashboard-${profile}.json`), JSON.stringify(data));
    console.log(`build-pages: wrote dashboard-${profile}.json (${data.funds.length} funds, prices to ${data.analysis.funds[0]?.latest_date ?? '-'})`);
  }
}

function buildSite(): void {
  const nextBin = path.join(DASHBOARD_DIR, 'node_modules', 'next', 'dist', 'bin', 'next');
  const result = spawnSync(process.execPath, [nextBin, 'build'], {
    cwd: DASHBOARD_DIR,
    stdio: 'inherit',
    env: { ...process.env, NEXT_PUBLIC_STATIC_SITE: '1', NEXT_PUBLIC_BASE_PATH: BASE_PATH },
  });
  if (result.status !== 0) fail(`next build failed (exit ${result.status ?? result.signal})`);
  // Tell GitHub Pages not to run the output through Jekyll (it would drop _next/).
  fs.writeFileSync(path.join(DASHBOARD_DIR, 'out', '.nojekyll'), '');
}

exportData();
buildSite();
console.log(`build-pages: site ready in out/ (served under ${BASE_PATH}/)`);
