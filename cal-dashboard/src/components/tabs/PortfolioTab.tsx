'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { TOOLTIP_STYLE, lkr, num, pct, signedPct, tone } from '../../lib/format';
import { FUND_TYPES, TYPE_LONG } from '../../lib/labels';
import type { ViewModel } from '../../lib/model';
import { STATIC_SITE } from '../../lib/site';
import { EmptyState, FundName, Stat, Term } from '../ui';

export function PortfolioTab({ vm }: { vm: ViewModel }) {
  const portfolio = vm.analysis?.current_portfolio;
  if (!portfolio && STATIC_SITE) {
    return (
      <EmptyState>
        <h2>Your holdings stay private</h2>
        <p className="muted">This public copy never includes anyone’s holdings. Run the dashboard on your own computer,
          with your <code>portfolio.local.json</code>, to see how your funds are doing.</p>
      </EmptyState>
    );
  }
  if (!portfolio) {
    return (
      <EmptyState>
        <h2>Add your holdings</h2>
        <p className="muted">Copy <code>portfolio.example.json</code> to <code>portfolio.local.json</code> in the project folder,
          enter what you hold in each fund, then press Recalculate. That file never leaves your computer and is never uploaded to GitHub.</p>
      </EmptyState>
    );
  }
  const slices = portfolio.positions.map((p) => ({ code: p.code, name: vm.nameOf(p.code), value: p.value_lkr }));

  return (
    <div className="stack">
      <section className="tiles">
        <Stat label="Total value" value={lkr(portfolio.total_lkr)} sub={`as of ${portfolio.as_of}`} />
        <Stat label={<Term term="earningNow">Earning per year</Term>} value={pct(portfolio.weighted_yield_pct, 1)}
          sub={portfolio.est_annual_income_lkr != null ? `about ${lkr(portfolio.est_annual_income_lkr)} a year before tax` : undefined} />
        <Stat label="Funds you hold" value={String(portfolio.positions.length)} sub="all with one fund manager (CAL)" />
      </section>

      <section className="grid two">
        <div className="card">
          <h2>What you hold</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Tooltip formatter={(v) => lkr(Number(v))} contentStyle={TOOLTIP_STYLE} />
              <Pie data={slices} dataKey="value" nameKey="name" innerRadius={60} outerRadius={105} paddingAngle={2}>
                {slices.map((s) => <Cell key={s.code} fill={vm.colorOf(s.code)} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <ul className="legend-list">
            {slices.map((s) => (
              <li key={s.code}><i style={{ background: vm.colorOf(s.code) }} />{s.name}<span>{lkr(s.value)}</span></li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2>Your mix vs your <Term term="target">target</Term></h2>
          <p className="muted">For the {vm.analysis?.risk_profile === 'conservative' ? 'Low' : vm.analysis?.risk_profile === 'growth' ? 'High' : 'Medium'} risk level.</p>
          <div className="mix">
            {FUND_TYPES.map((type) => {
              const have = portfolio.class_weights_pct[type] ?? 0;
              const target = portfolio.target_weights_pct[type] ?? 0;
              return (
                <div key={type} className="mix-row">
                  <div className="mix-label"><span>{TYPE_LONG[type]}</span><span className="muted">{num(have, 0)}% now · target {num(target, 0)}%</span></div>
                  <div className="mix-bar" aria-label={`${num(have, 0)} percent now, target ${num(target, 0)} percent`}>
                    <span className="fill" style={{ width: `${Math.min(have, 100)}%` }} />
                    <span className="marker" style={{ left: `${Math.min(target, 100)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="note">The white line is the target. New money is sent to the gaps first.</p>
        </div>
      </section>

      <section className="card">
        <h2>Each fund you hold</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fund</th><th>Value</th><th>Share</th>
                <th><Term term="earningNow" /></th><th><Term term="last12m" /></th><th><Term term="rank" /></th><th>Could you earn more?</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.positions.map((p) => {
                const gap = p.yield_gap_vs_best_pp;
                const better = gap !== null && gap < -0.25 && p.best_peer_code;
                return (
                  <tr key={p.code}>
                    <td><FundName name={vm.nameOf(p.code)} code={p.code} /></td>
                    <td>{lkr(p.value_lkr)}</td>
                    <td>{num(p.weight_pct, 0)}%</td>
                    <td>{pct(p.yield_30d_ann, 1)}</td>
                    <td className={tone(p.return_1y)}>{signedPct(p.return_1y)}</td>
                    <td>{p.rank_in_class ? `#${p.rank_in_class} of ${p.peers_in_class}` : '-'}</td>
                    <td>
                      {better
                        ? <span className="bad">{vm.nameOf(p.best_peer_code!)} earns {num(Math.abs(gap!), 1)} % points more (~{lkr(p.value_lkr * Math.abs(gap!) / 100)}/yr)</span>
                        : <span className="good">Already among the best of its type</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="note">A lower rate can mean a shorter, safer portfolio. Compare the fund fact sheets before switching, and check for exit fees.</p>
      </section>
    </div>
  );
}
