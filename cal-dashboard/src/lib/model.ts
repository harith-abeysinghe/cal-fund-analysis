import type { AnalysisFund, AnalysisPayload, DashboardData } from '../types';
import { COLORS } from './format';
import { friendlyName } from './labels';

/** Lookups every tab needs, computed once per data load. */
export type ViewModel = {
  data: DashboardData;
  analysis: AnalysisPayload | null;
  names: Map<string, string>;
  fundsByCode: Map<string, AnalysisFund>;
  held: Set<string>;
  latestDate: string;
  nameOf: (code: string) => string;
  colorOf: (code: string) => string;
};

export const buildViewModel = (data: DashboardData): ViewModel => {
  const analysis = data.analysis;
  const funds = analysis?.funds ?? [];
  const names = new Map(funds.map((f) => [f.code, friendlyName(f.name)]));
  const order = data.funds.map((f) => f.code);
  return {
    data,
    analysis,
    names,
    fundsByCode: new Map(funds.map((f) => [f.code, f])),
    held: new Set((analysis?.current_portfolio?.positions ?? []).map((p) => p.code)),
    latestDate: data.funds.reduce((max, f) => (f.lastDate > max ? f.lastDate : max), ''),
    nameOf: (code) => names.get(code) ?? code,
    colorOf: (code) => COLORS[Math.max(order.indexOf(code), 0) % COLORS.length],
  };
};
