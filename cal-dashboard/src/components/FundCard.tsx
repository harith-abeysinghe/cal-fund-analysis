'use client';

import type { AnalysisFund, FundRealReturns } from '../types';
import { fundSize, num, pct, signedPct, tone } from '../lib/format';
import { marketLink } from '../lib/labels';
import { FundName, Term } from './ui';

type Props = {
  fund: AnalysisFund;
  name: string;
  held: boolean;
  peers: number;
  real?: FundRealReturns;
  marketCorrelation?: number | null;
};

/** One fund, described in plain words. Share funds lead with long-run growth; others with current earnings. */
export function FundCard({ fund: f, name, held, peers, real, marketCorrelation }: Props) {
  const isShares = f.asset_class === 'growth';
  const fullYears = real?.periods.filter((p) => /^\d{4}$/.test(p.label)) ?? [];
  const beaten = fullYears.filter((p) => p.real_pct > 0).length;

  return (
    <article className={`fund-card${f.rank_in_class === 1 ? ' top' : ''}`}>
      <header>
        <FundName name={name} code={f.code} held={held} />
        {f.rank_in_class && <span className="pill rank">#{f.rank_in_class} of {peers}</span>}
      </header>

      <div className="headline">
        {isShares ? (
          <>
            <strong className={tone(f.cagr_3y)}>{pct(f.cagr_3y, 1)}</strong>
            <Term term="avg3y" />
          </>
        ) : (
          <>
            <strong>{pct(f.yield_30d_ann, 1)}</strong>
            <Term term="earningNow" />
          </>
        )}
      </div>

      <dl>
        <div><dt><Term term="last12m" /></dt><dd className={tone(f.return_1y)}>{signedPct(f.return_1y)}</dd></div>
        {isShares ? (
          <>
            <div><dt><Term term="biggestDrop" /></dt><dd className={tone(f.max_drawdown_3y)}>{signedPct(f.max_drawdown_3y)}</dd></div>
            <div><dt><Term term="buySellCost" /></dt><dd>about {pct(f.price_spread_pct, 1)}</dd></div>
            {marketCorrelation !== undefined && (
              <div><dt><Term term="movesWithMarket" /></dt><dd>{marketLink(marketCorrelation ?? null)}</dd></div>
            )}
          </>
        ) : (
          <>
            <div><dt><Term term="avg3y" /></dt><dd>{pct(f.cagr_3y, 1)}</dd></div>
            <div><dt><Term term="worst12m" /></dt><dd className={tone(f.worst_rolling_1y)}>{signedPct(f.worst_rolling_1y)}</dd></div>
          </>
        )}
        {fullYears.length > 0 && (
          <div><dt><Term term="beatInflation" /></dt><dd>{beaten} of {fullYears.length} years</dd></div>
        )}
        <div><dt><Term term="fundSize" /></dt><dd>{fundSize(f.aum_lkr)}</dd></div>
      </dl>

      {f.allocation_lkr > 0 && (
        <footer>This month&apos;s plan puts <b>LKR {num(f.allocation_lkr, 0)}</b> here</footer>
      )}
    </article>
  );
}
