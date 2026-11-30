'use client';

import { useMemo, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS, GRID, TOOLTIP_STYLE, num, pct } from '../../lib/format';
import { FUND_TYPES, TYPE_LABEL } from '../../lib/labels';
import type { ViewModel } from '../../lib/model';
import { Segmented } from '../ui';

type View = 'growth' | 'rolling1y' | 'price';
type Range = '1' | '3' | '5' | 'all';

const VIEW_TEXT: Record<View, { title: string; help: string }> = {
  growth: { title: 'What LKR 100 would have grown to', help: 'Every fund starts at 100 on the first day shown, so you can compare them fairly.' },
  rolling1y: { title: 'Return over the previous 12 months', help: 'Each point shows how much you would have made if you had invested exactly a year earlier.' },
  price: { title: 'Unit price (LKR)', help: 'The raw price of one unit. Hard to compare across funds; use “Growth of LKR 100” for that.' },
};

export function PriceChartsTab({ vm }: { vm: ViewModel }) {
  const all = vm.data.funds.map((f) => f.code);
  const defaults = vm.held.size ? [...vm.held] : (vm.analysis?.funds.filter((f) => f.rank_in_class === 1).map((f) => f.code) ?? all.slice(0, 4));
  const [view, setView] = useState<View>('growth');
  const [range, setRange] = useState<Range>('3');
  const [shown, setShown] = useState<string[]>(defaults);

  const rows = useMemo(() => {
    const grid = vm.data.grid;
    if (!grid.length) return [];
    const last = grid.at(-1)!.date;
    const cutoff = range === 'all' ? '' : `${Number(last.slice(0, 4)) - Number(range)}${last.slice(4)}`;
    const index = new Map(grid.map((row, i) => [row.date, i]));
    const base: Record<string, number> = {};
    return grid.filter((row) => row.date >= cutoff).map((row) => {
      const out: Record<string, number | string> = { date: row.date };
      for (const code of shown) {
        const price = row[code];
        if (typeof price !== 'number') continue;
        if (view === 'price') out[code] = price;
        else if (view === 'growth') { base[code] ??= price; out[code] = (price / base[code]) * 100; }
        else {
          const prior = grid[(index.get(row.date) ?? 0) - 52]?.[code];
          if (typeof prior === 'number') out[code] = (price / prior - 1) * 100;
        }
      }
      return out;
    });
  }, [vm.data.grid, shown, view, range]);

  const toggle = (code: string) => setShown((cur) => (cur.includes(code) ? cur.filter((c) => c !== code) : [...cur, code]));
  const typeOf = (code: string) => vm.fundsByCode.get(code)?.asset_class ?? 'income';

  return (
    <div className="stack">
      <section className="card">
        <div className="chart-controls">
          <Segmented label="Chart" value={view} onChange={setView} options={[
            { value: 'growth', label: 'Growth of LKR 100' }, { value: 'rolling1y', label: '12-month return' }, { value: 'price', label: 'Unit price' },
          ]} />
          <Segmented label="Period" value={range} onChange={setRange} options={[
            { value: '1', label: '1 year' }, { value: '3', label: '3 years' }, { value: '5', label: '5 years' }, { value: 'all', label: 'All' },
          ]} />
        </div>
        <h2 className="section-gap">{VIEW_TEXT[view].title}</h2>
        <p className="muted">{VIEW_TEXT[view].help}</p>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
            <XAxis dataKey="date" stroke={AXIS} minTickGap={48} />
            <YAxis stroke={AXIS} domain={['auto', 'auto']} tickFormatter={(v) => (view === 'rolling1y' ? `${v}%` : num(Number(v), 0))} />
            <Tooltip formatter={(v) => (view === 'rolling1y' ? pct(Number(v), 1) : num(Number(v)))} contentStyle={TOOLTIP_STYLE} />
            <Legend />
            {shown.map((code) => (
              <Line key={code} type="monotone" dataKey={code} name={vm.nameOf(code)} stroke={vm.colorOf(code)}
                strokeWidth={vm.held.has(code) ? 3 : 1.8} dot={false} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
        <p className="note">A sudden one-day drop in a cash-like or bond fund usually means the fund paid out a distribution or split its units, not a loss. The rankings ignore history before those dates.</p>
      </section>

      <section className="card">
        <h2>Choose funds</h2>
        {FUND_TYPES.map((type) => (
          <div key={type} className="chip-group">
            <span className="muted">{TYPE_LABEL[type]}</span>
            <div className="chip-row">
              {all.filter((c) => typeOf(c) === type).map((code) => (
                <button key={code} type="button" className={shown.includes(code) ? 'chip on' : 'chip'} onClick={() => toggle(code)}
                  style={shown.includes(code) ? { borderColor: vm.colorOf(code) } : undefined}>
                  {vm.nameOf(code)}{vm.held.has(code) ? ' ★' : ''}
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="note">★ = you own it. Thicker lines are funds you own.</p>
      </section>
    </div>
  );
}
