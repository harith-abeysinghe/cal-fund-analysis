import { NextResponse } from 'next/server';
import path from 'node:path';
import { buildDashboardData } from '../../../lib/dashboardData';

export const dynamic = 'force-dynamic';

const REPO_ROOT = path.resolve(process.cwd(), '..');
const NAV_PATH = path.join(REPO_ROOT, 'data', 'nav_history.csv');
const ANALYSIS_PATH = path.join(REPO_ROOT, 'output', 'analysis', 'analysis.json');

export async function GET() {
  return NextResponse.json(buildDashboardData(NAV_PATH, ANALYSIS_PATH));
}
