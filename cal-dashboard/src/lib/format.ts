type Num = number | null | undefined;

const missing = (v: Num): v is null | undefined => v === null || v === undefined || Number.isNaN(v);

export const num = (v: Num, digits = 2): string =>
  missing(v) ? '-' : new Intl.NumberFormat('en-LK', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);

export const pct = (v: Num, digits = 2): string => (missing(v) ? '-' : `${num(v, digits)}%`);

export const signedPct = (v: Num, digits = 1): string => (missing(v) ? '-' : `${v > 0 ? '+' : ''}${num(v, digits)}%`);

export const points = (v: Num, digits = 2): string =>
  missing(v) ? '-' : `${v > 0 ? '+' : ''}${num(v, digits)} % points`;

export const lkr = (v: Num): string =>
  missing(v) ? '-' : `LKR ${new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 }).format(v)}`;

export const fundSize = (v: Num): string => {
  if (missing(v)) return '-';
  if (v >= 1e9) return `LKR ${num(v / 1e9, 1)} billion`;
  return `LKR ${num(v / 1e6, 0)} million`;
};

/** Green for good, red for bad. `higherIsBetter=false` flips it (e.g. costs). */
export const tone = (v: Num, higherIsBetter = true): string | undefined => {
  if (missing(v) || v === 0) return undefined;
  return (v > 0) === higherIsBetter ? 'good' : 'bad';
};

export const COLORS = ['#38bdf8', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6', '#f97316', '#eab308',
  '#ec4899', '#84cc16', '#6366f1', '#06b6d4', '#fb7185', '#a3e635', '#c084fc'];

export const TOOLTIP_STYLE = { background: '#020617', border: '1px solid #1e293b', borderRadius: 12 };
export const AXIS = '#94a3b8';
export const GRID = '#1f2937';
