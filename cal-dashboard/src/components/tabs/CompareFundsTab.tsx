'use client';

import { useState } from 'react';
import { fundSize, lkr, num, pct, points, signedPct, tone } from '../../lib/format';
import { FUND_TYPES, TYPE_BLURB, TYPE_LABEL, type FundType } from '../../lib/labels';
import type { ViewModel } from '../../lib/model';
import { FundCard } from '../FundCard';
import { EmptyState, FundName, Segmented, Term } from '../ui';

const plainReason = (note: string): string => note
  .replace(/^closed-end fund.*$/i, 'closed-end: you can’t buy into it any day')
  .replace(/^small fund: AUM LKR ([\d.,]+)M$/i, 'very small fund (LKR $1 million)')
  .replace(/^only (\d+) days of clean history$/i, 'less than a year of reliable price history ($1 days)')
  .replace(/^no 1-year return$/i, 'no 12-month result yet')
  .replace(/^price stale for (\d+) days$/i, 'price not updated for $1 days');

export function CompareFundsTab({ vm }: { vm: ViewModel }) {
  const [type, setType] = useState<FundType>('income');
  const [detailed, setDetailed] = useState(false);
  const a = vm.analysis;
  if (!a) return <EmptyState>No analysis yet. Use <b>Get latest prices</b> at the top.</EmptyState>;

  const ofType = a.funds.filter((f) => f.asset_class === type);
  const ranked = ofType.filter((f) => f.eligible).sort((x, y) => (x.rank_in_class ?? 99) - (y.rank_in_class ?? 99));
  const skipped = ofType.filter((f) => !f.eligible);
  const corr = new Map((a.market_context?.equity_vs_index ?? []).map((e) => [e.code, e.correlation]));

  return (
    <div className="stack">
      <section className="card">
        <Segmented label="Fund type" value={type} onChange={setType}
          options={FUND_TYPES.map((t) => ({ value: t, label: TYPE_LABEL[t] }))} />
        <p className="muted type-blurb">{TYPE_BLURB[type]} Funds are only ranked against others of the same type. <Term term="rank">How ranking works</Term></p>
      </section>

      <section className="card-grid">
        {ranked.map((f) => (
          <FundCard key={f.code} fund={f} name={vm.nameOf(f.code)} held={vm.held.has(f.code)} peers={ranked.length}
            real={a.real_returns[f.code]} marketCorrelation={type === 'growth' ? corr.get(f.code) ?? null : undefined} />
        ))}
      </section>

      {skipped.length > 0 && (
        <details className="card more">
          <summary><Term term="notConsidered">Not considered, and why ({skipped.length})</Term></summary>
          <ul className="skip-list">
            {skipped.map((f) => (
              <li key={f.code}>
                <FundName name={vm.nameOf(f.code)} code={f.code} held={vm.held.has(f.code)} />
                <span className="muted">{f.eligibility_notes.map(plainReason).join('; ')}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <section className="card">
        <label className="toggle">
          <input type="checkbox" checked={detailed} onChange={(e) => setDetailed(e.target.checked)} />
          <span>Show detailed table (all numbers, all funds of this type)</span>
        </label>
        {detailed && (
          <div className="table-wrap section-gap">
            <table>
              <thead>
                <tr>
                  <th>Fund</th><th><Term term="rank">Rank</Term></th><th>Score</th>
                  <th><Term term="earningNow" /></th><th><Term term="last12m" /></th><th><Term term="avg3y" /></th>
                  <th><Term term="avg5y" /></th><th><Term term="bumpy" /></th><th><Term term="biggestDrop" /></th>
                  <th><Term term="worst12m" /></th><th><Term term="extraVsCash" /></th><th><Term term="buySellCost" /></th>
                  <th><Term term="fundSize" /></th><th>This month</th>
                </tr>
              </thead>
              <tbody>
                {[...ranked, ...skipped].map((f) => (
                  <tr key={f.code} title={f.data_breaks.join('\n')}>
                    <td><FundName name={vm.nameOf(f.code)} code={f.code} held={vm.held.has(f.code)} /></td>
                    <td>{f.eligible ? `#${f.rank_in_class}` : <span className="muted">skipped</span>}</td>
                    <td>{num(f.score, 0)}</td>
                    <td>{pct(f.yield_30d_ann)}</td>
                    <td className={tone(f.return_1y)}>{signedPct(f.return_1y, 2)}</td>
                    <td className={tone(f.cagr_3y)}>{pct(f.cagr_3y)}</td>
                    <td className={tone(f.cagr_5y)}>{pct(f.cagr_5y)}</td>
                    <td>{pct(f.volatility_1y)}</td>
                    <td className={tone(f.max_drawdown_3y)}>{signedPct(f.max_drawdown_3y, 2)}</td>
                    <td className={tone(f.worst_rolling_1y)}>{signedPct(f.worst_rolling_1y, 2)}</td>
                    <td className={tone(f.excess_1y_vs_benchmark)}>{points(f.excess_1y_vs_benchmark)}</td>
                    <td>{pct(f.price_spread_pct)}</td>
                    <td>{fundSize(f.aum_lkr)}</td>
                    <td>{f.allocation_lkr ? lkr(f.allocation_lkr) : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
