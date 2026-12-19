'use client';

import type { ReactNode } from 'react';
import { lkr, num, pct } from '../../lib/format';
import { RISK_LEVELS, TYPE_LABEL, TYPE_NOUN, plainText, riskLabel } from '../../lib/labels';
import type { ViewModel } from '../../lib/model';
import { STATIC_SITE } from '../../lib/site';
import { EmptyState, FundName, Notice, Stat, Term } from '../ui';

type Props = {
  vm: ViewModel;
  budget: string;
  onBudget: (value: string) => void;
  riskProfile: string;
  onRiskProfile: (value: string) => void;
  onRecalculate: () => void;
  busy: boolean;
};

const PROJECTION_LABELS = ['If today’s rates hold', 'If the last 12 months repeat', 'If the last 3 years repeat'];

export function ThisMonthTab({ vm, budget, onBudget, riskProfile, onRiskProfile, onRecalculate, busy }: Props) {
  const a = vm.analysis;
  const portfolio = a?.current_portfolio ?? null;
  const latestInflation = a?.inflation.at(-1);
  const level = RISK_LEVELS.find((r) => r.value === riskProfile);

  return (
    <div className="stack">
      <section className="card controls">
        <label className="field">
          <span>Money to invest this month (LKR)</span>
          <input type="number" min={1000} step={1000} value={budget} onChange={(e) => onBudget(e.target.value)}
            disabled={STATIC_SITE} />
          {STATIC_SITE && <small className="muted">Fixed on the public copy. Run the dashboard on your computer to try other amounts.</small>}
        </label>
        <div className="field">
          <span>How much risk are you comfortable with?</span>
          <div className="segmented" role="radiogroup" aria-label="Risk level">
            {RISK_LEVELS.map((r) => (
              <button key={r.value} type="button" role="radio" aria-checked={riskProfile === r.value}
                className={riskProfile === r.value ? 'on' : ''} onClick={() => onRiskProfile(r.value)}>
                {r.label}
              </button>
            ))}
          </div>
          {level && <small className="muted">{level.hint}</small>}
        </div>
        {!STATIC_SITE && (
          <button className="primary-button" type="button" onClick={onRecalculate} disabled={busy}>
            {busy ? 'Working…' : 'Recalculate'}
          </button>
        )}
      </section>

      {!a ? (
        <EmptyState>No analysis yet. Use <b>Get latest prices</b> at the top to build one.</EmptyState>
      ) : (
        <>
          <section className="card">
            <h2>Where your {lkr(a.budget_lkr)} could go</h2>
            <p className="muted">Risk level: {riskLabel(a.risk_profile)}. {a.risk_profile_description}</p>
            <ul className="plan-list">
              {a.holdings.map((h) => (
                <li key={h.code}>
                  <div>
                    <FundName name={vm.nameOf(h.code)} code={h.code} held={vm.held.has(h.code)} />
                    <small className="muted">{TYPE_LABEL[h.asset_class]} · {planReason(vm, h.code, h.asset_class)}</small>
                  </div>
                  <div className="plan-amount"><strong>{lkr(h.allocation_lkr)}</strong><small className="muted">{num(h.weight_pct, 0)}%</small></div>
                </li>
              ))}
            </ul>
            {portfolio && <p className="note">New money goes to the fund types furthest below your <Term term="target">target mix</Term>, so you never have to sell anything to rebalance.</p>}
          </section>

          <section className="tiles">
            <Stat label="Your savings now" value={portfolio ? lkr(portfolio.total_lkr) : '-'}
              sub={portfolio ? `as of ${portfolio.as_of}` : 'add portfolio.local.json'} />
            <Stat label={<Term term="earningNow">Your savings earn (per year)</Term>}
              value={portfolio?.weighted_yield_pct != null ? pct(portfolio.weighted_yield_pct, 1) : '-'}
              sub={portfolio?.est_annual_income_lkr != null ? `about ${lkr(portfolio.est_annual_income_lkr)} a year before tax` : undefined} />
            <Stat label={<Term term="inflation">Prices are rising by</Term>}
              value={latestInflation ? pct(latestInflation.ccpi_yoy_pct, 1) : '-'}
              sub={latestInflation ? `a year (${latestInflation.label})` : undefined} toneClass="warn" />
          </section>

          <section className="card">
            <h2>Things to know this month</h2>
            <div className="stack tight">{thingsToKnow(vm).map((item, i) => <div key={i}>{item}</div>)}</div>
            <details className="more">
              <summary>See everything the analysis found</summary>
              <ul className="insights">{a.insights.map((i) => <li key={i}>{plainText(i, vm.names)}</li>)}</ul>
            </details>
          </section>

          {a.projections.length > 0 && (
            <section className="card">
              <h2>What this could grow to in {a.projections[0].years} years</h2>
              <p className="muted">
                Investing {lkr(a.budget_lkr)} every month as above
                {a.starting_value_lkr > 0 && `, plus the ${lkr(a.starting_value_lkr)} you already have`}.
                These replay past or current rates. They are illustrations, not forecasts.
              </p>
              <div className="tiles">
                {a.projections.map((p, i) => (
                  <Stat key={p.scenario} label={PROJECTION_LABELS[i] ?? p.scenario} value={lkr(p.projected_value_lkr)}
                    sub={`${p.gain_lkr >= 0 ? 'gain' : 'loss'} of ${lkr(Math.abs(p.gain_lkr))} · ${pct(p.annual_return_pct, 1)} a year`}
                    toneClass={p.gain_lkr >= 0 ? undefined : 'bad'} />
                ))}
              </div>
              <p className="note">You would put in {lkr(a.projections[0].contributed_lkr)} in total. Before tax; buying and selling costs are already deducted.</p>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function planReason(vm: ViewModel, code: string, type: string): string {
  const portfolio = vm.analysis?.current_portfolio;
  const f = vm.fundsByCode.get(code);
  if (portfolio) {
    const have = portfolio.class_weights_pct[type] ?? 0;
    const target = portfolio.target_weights_pct[type] ?? 0;
    if (have + 1 < target) {
      return `you have ${num(have, 0)}% here vs a ${num(target, 0)}% target`;
    }
  }
  if (!f) return '';
  const peers = vm.analysis?.funds.filter((x) => x.asset_class === f.asset_class && x.eligible).length ?? 0;
  const rank = f.rank_in_class ? `#${f.rank_in_class} of ${peers} ${TYPE_NOUN[type]}` : '';
  if (type === 'growth') return `${rank}, needs 5+ years`;
  return `${rank}, earning ${pct(f.yield_30d_ann, 1)} a year now`;
}

function thingsToKnow(vm: ViewModel): ReactNode[] {
  const a = vm.analysis!;
  const items: ReactNode[] = [];
  const inflation = a.inflation.at(-1);
  const portfolio = a.current_portfolio;

  if (inflation) {
    const losing = a.funds.filter((f) => (f.eligible || vm.held.has(f.code)) && f.yield_30d_ann !== null
      && f.yield_30d_ann < inflation.ccpi_yoy_pct);
    for (const f of losing) {
      items.push(
        <Notice kind="warn">
          The {vm.nameOf(f.code)} earns {pct(f.yield_30d_ann, 1)} a year, less than {pct(inflation.ccpi_yoy_pct, 1)} inflation,
          so money there is losing buying power. Keep only an emergency buffer in it.
        </Notice>,
      );
    }
  }

  const gaps = (portfolio?.positions ?? [])
    .filter((p) => p.yield_gap_vs_best_pp !== null && p.yield_gap_vs_best_pp < -0.25 && p.best_peer_code)
    .sort((x, y) => (x.yield_gap_vs_best_pp ?? 0) - (y.yield_gap_vs_best_pp ?? 0));
  if (gaps[0]) {
    const g = gaps[0];
    const perYear = g.value_lkr * Math.abs(g.yield_gap_vs_best_pp ?? 0) / 100;
    items.push(
      <Notice>
        Your {vm.nameOf(g.code)} earns {num(Math.abs(g.yield_gap_vs_best_pp ?? 0), 1)} <Term term="percentPoints" /> less than
        the {vm.nameOf(g.best_peer_code!)}, about {lkr(perYear)} a year on what you hold. A lower rate can mean a safer
        portfolio, so compare the fund fact sheets before switching.
      </Notice>,
    );
  }

  const policy = a.market_context?.rates.policy_rate_opr;
  if (policy) {
    const raised = /raised|increase/i.test(policy.note);
    const cut = /cut|reduce|lower/i.test(policy.note);
    items.push(
      <Notice>
        The <Term term="policyRate" /> is {pct(policy.value)} ({raised ? 'raised' : cut ? 'cut' : 'set'} on {policy.date}).
        {raised && ' Bond funds can dip for a few weeks after a rise while cash-like funds start earning more.'}
        {cut && ' Bond funds often gain a little after a cut, while cash-like funds start earning less.'}
      </Notice>,
    );
  }

  if (portfolio && inflation && portfolio.weighted_yield_pct !== null) {
    const real = ((1 + portfolio.weighted_yield_pct / 100) / (1 + inflation.ccpi_yoy_pct / 100) - 1) * 100;
    items.push(
      <Notice kind={real > 0 ? 'good' : 'warn'}>
        Your savings earn about {pct(portfolio.weighted_yield_pct, 1)} a year while prices rise {pct(inflation.ccpi_yoy_pct, 1)},
        leaving about {pct(real, 1)} of real growth (<Term term="afterInflation">after inflation</Term>), and less after the 10% withholding tax.
      </Notice>,
    );
  }
  return items.slice(0, 4);
}
