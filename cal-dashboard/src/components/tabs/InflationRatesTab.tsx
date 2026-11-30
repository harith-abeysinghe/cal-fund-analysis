'use client';

import { useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS, GRID, TOOLTIP_STYLE, num, pct, points, signedPct, tone } from '../../lib/format';
import { marketLink } from '../../lib/labels';
import type { ViewModel } from '../../lib/model';
import { EmptyState, FundName, Stat, Term } from '../ui';

const RATE_CARDS = [
  { key: 'policy_rate_opr', term: 'policyRate' as const, label: 'Central Bank policy rate' },
  { key: 'tbill_364d', term: 'tbill' as const, label: '12-month Treasury bill' },
  { key: 'fd_12m_avg', term: 'fixedDeposit' as const, label: '12-month fixed deposit (average)' },
];

export function InflationRatesTab({ vm }: { vm: ViewModel }) {
  const a = vm.analysis;
  const codes = (a?.funds ?? [])
    .filter((f) => (f.eligible || vm.held.has(f.code)) && a?.real_returns[f.code]?.periods.length)
    .map((f) => f.code);
  const [shown, setShown] = useState<string[]>(() => {
    const held = codes.filter((c) => vm.held.has(c));
    return held.length ? held : codes.slice(0, 3);
  });
  if (!a) return <EmptyState>No analysis yet. Use <b>Get latest prices</b> at the top.</EmptyState>;

  const market = a.market_context;
  const latest = a.inflation.at(-1);
  const rows = a.inflation.map((period) => {
    const row: Record<string, number | string> = { label: period.label.replace('12m to ', 'Last 12m to '), inflation: period.ccpi_yoy_pct };
    for (const code of shown) {
      const match = a.real_returns[code]?.periods.find((p) => p.label === period.label);
      if (match) row[code] = match.nominal_pct;
    }
    return row;
  });
  const toggle = (code: string) => setShown((cur) => (cur.includes(code) ? cur.filter((c) => c !== code) : [...cur, code]));
  const usdLabels = Array.from(new Set(market?.usd_returns.map((u) => u.label) ?? []));
  const usdCodes = Array.from(new Set(market?.usd_returns.map((u) => u.code) ?? []));

  return (
    <div className="stack">
      <section className="card">
        <h2>Did your money keep up with prices?</h2>
        <p className="muted">Red bars show how fast prices rose (<Term term="inflation" />) each year. Lines show what each fund earned in the same 12 months. Above the bar means your money gained buying power.</p>
        <div className="chip-row section-gap">
          {codes.map((code) => (
            <button key={code} type="button" className={shown.includes(code) ? 'chip on' : 'chip'} onClick={() => toggle(code)}
              style={shown.includes(code) ? { borderColor: vm.colorOf(code) } : undefined}>
              {vm.nameOf(code)}{vm.held.has(code) ? ' ★' : ''}
            </button>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={340}>
          <ComposedChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID} />
            <XAxis dataKey="label" stroke={AXIS} />
            <YAxis stroke={AXIS} tickFormatter={(v) => `${v}%`} />
            <Tooltip formatter={(v) => pct(Number(v), 1)} contentStyle={TOOLTIP_STYLE} />
            <Legend />
            <Bar dataKey="inflation" name="Inflation" fill="#ef4444" fillOpacity={0.45} />
            {shown.map((code) => (
              <Line key={code} type="monotone" dataKey={code} name={vm.nameOf(code)} stroke={vm.colorOf(code)} strokeWidth={2.4} />
            ))}
          </ComposedChart>
        </ResponsiveContainer>

        <div className="table-wrap section-gap">
          <table>
            <thead>
              <tr><th>Year</th><th>Prices rose</th>{shown.map((c) => <th key={c}>{vm.nameOf(c)}<br /><span className="muted">after inflation</span></th>)}</tr>
            </thead>
            <tbody>
              {a.inflation.map((period) => (
                <tr key={period.label}>
                  <td><a href={period.source} target="_blank" rel="noreferrer">{period.label.replace('12m to ', 'Last 12 months to ')}</a></td>
                  <td>{pct(period.ccpi_yoy_pct, 1)}</td>
                  {shown.map((code) => {
                    const p = a.real_returns[code]?.periods.find((x) => x.label === period.label);
                    if (!p) return <td key={code} className="muted">-</td>;
                    return (
                      <td key={code} className={p.real_pct > 0 ? 'good' : 'bad'} title={`Fund earned ${pct(p.nominal_pct, 1)}`}>
                        {p.real_pct > 0 ? '✓' : '✗'} {signedPct(p.real_pct)}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="summary-row">
                <td colSpan={2}><Term term="beatInflation">Years it beat inflation</Term></td>
                {shown.map((code) => {
                  const full = a.real_returns[code]?.periods.filter((p) => /^\d{4}$/.test(p.label)) ?? [];
                  return <td key={code}>{full.filter((p) => p.real_pct > 0).length} of {full.length}</td>;
                })}
              </tr>
              <tr className="summary-row">
                <td colSpan={2}>Total growth after inflation</td>
                {shown.map((code) => {
                  const r = a.real_returns[code];
                  return <td key={code} className={tone(r?.cumulative_real_pct)}>{r?.cumulative_real_pct == null ? '-' : `${signedPct(r.cumulative_real_pct, 0)} since ${r.cumulative_since}`}</td>;
                })}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="note">Hover a cell to see what the fund earned before inflation. 2022’s 57% inflation still drags down every fund’s long-run total.</p>
      </section>

      {market && (
        <>
          <section className="card">
            <h2>Interest rates and the alternatives</h2>
            <p className="muted">Interest rates drive what cash-like and bond funds earn. A Treasury bill or fixed deposit is the alternative, but it locks your money in.</p>
            <div className="tiles section-gap">
              {RATE_CARDS.filter((r) => market.rates[r.key]).map((r) => (
                <Stat key={r.key} label={<Term term={r.term}>{r.label}</Term>} value={pct(market.rates[r.key].value)}
                  sub={<a href={market.rates[r.key].source} target="_blank" rel="noreferrer">as of {market.rates[r.key].date}</a>} />
              ))}
              {latest && <Stat label={<Term term="inflation" />} value={pct(latest.ccpi_yoy_pct, 1)} sub={latest.label} toneClass="warn" />}
            </div>
            <div className="table-wrap section-gap">
              <table>
                <thead><tr><th>Fund</th><th><Term term="earningNow" /></th><th>vs 12-month T-bill</th><th>vs 12-month fixed deposit</th></tr></thead>
                <tbody>
                  {market.rate_comparisons.map((r) => (
                    <tr key={r.code}>
                      <td><FundName name={vm.nameOf(r.code)} code={r.code} held={vm.held.has(r.code)} /></td>
                      <td>{pct(r.yield_30d_ann, 1)}</td>
                      <td className={tone(r.vs_tbill_364d_pp)}>{points(r.vs_tbill_364d_pp)}</td>
                      <td className={tone(r.vs_fd_12m_pp)}>{points(r.vs_fd_12m_pp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="note">Both sides are before tax (10% withholding tax applies to each). Update rates in <code>data/market_indicators.csv</code> when they change.</p>
          </section>

          <section className="grid two">
            {market.equity_vs_index.length > 0 && (
              <div className="card">
                <h2>Share funds vs the stock market</h2>
                <p className="muted">Compared with the Colombo All Share Price Index{market.index_latest ? ` (${num(market.index_latest.value, 0)} on ${market.index_latest.date})` : ''}.</p>
                <ul className="plain-rows">
                  {market.equity_vs_index.map((e) => (
                    <li key={e.code}>
                      <FundName name={vm.nameOf(e.code)} code={e.code} held={vm.held.has(e.code)} />
                      <span>Fund <b className={tone(e.fund_return_pct)}>{signedPct(e.fund_return_pct)}</b> vs market <b className={tone(e.index_return_pct)}>{signedPct(e.index_return_pct)}</b> since {e.since}</span>
                      <span className="muted"><Term term="movesWithMarket" />: {marketLink(e.correlation)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {usdLabels.length > 0 && (
              <div className="card">
                <h2><Term term="usdTerms">Your return in US dollars</Term></h2>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Fund</th>{usdLabels.map((l) => <th key={l}>{l}</th>)}</tr></thead>
                    <tbody>
                      <tr className="summary-row">
                        <td>Rupee vs dollar</td>
                        {usdLabels.map((l) => {
                          const change = market.usd_returns.find((u) => u.label === l)?.lkr_vs_usd_pct;
                          return <td key={l} className={tone(change)}>{signedPct(change)}</td>;
                        })}
                      </tr>
                      {usdCodes.map((code) => (
                        <tr key={code}>
                          <td>{vm.nameOf(code)}{vm.held.has(code) ? ' ★' : ''}</td>
                          {usdLabels.map((l) => {
                            const u = market.usd_returns.find((x) => x.code === code && x.label === l);
                            return <td key={l} className={tone(u?.usd_return_pct)} title={u ? `In rupees: ${signedPct(u.lkr_return_pct)}` : ''}>{u ? signedPct(u.usd_return_pct) : '-'}</td>;
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="note">Only years with a verified year-end exchange rate are shown.</p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
