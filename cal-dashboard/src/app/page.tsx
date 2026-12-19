'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { DashboardData, RefreshResult } from '../types';
import { buildViewModel } from '../lib/model';
import { TabBar, isTabId, type TabId } from '../components/TabBar';
import { ThisMonthTab } from '../components/tabs/ThisMonthTab';
import { PortfolioTab } from '../components/tabs/PortfolioTab';
import { CompareFundsTab } from '../components/tabs/CompareFundsTab';
import { PriceChartsTab } from '../components/tabs/PriceChartsTab';
import { InflationRatesTab } from '../components/tabs/InflationRatesTab';
import { HelpTab } from '../components/tabs/HelpTab';
import { STATIC_SITE, staticDataUrl } from '../lib/site';

const readHash = (): TabId => {
  const hash = typeof window === 'undefined' ? '' : window.location.hash.slice(1);
  return isTabId(hash) ? hash : 'month';
};

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState('');
  const [budget, setBudget] = useState('90000');
  const [riskProfile, setRiskProfile] = useState('balanced');
  const [years, setYears] = useState('5');
  const [tab, setTab] = useState<TabId>('month');

  const loadData = useCallback(async (profile?: string) => {
    const url = STATIC_SITE ? staticDataUrl(profile ?? 'balanced') : '/api/dashboard';
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Couldn't load the dashboard data (${response.status}).`);
    const payload = await response.json() as DashboardData;
    setData(payload);
    if (payload.analysis) {
      setBudget(String(payload.analysis.budget_lkr));
      setRiskProfile(payload.analysis.risk_profile);
      setYears(String(payload.analysis.projections[0]?.years ?? 5));
    }
  }, []);

  /** The public copy has one pre-built analysis per risk level, so switching loads it straight away. */
  const chooseRiskProfile = (profile: string) => {
    setRiskProfile(profile);
    if (!STATIC_SITE) return;
    setError(null);
    loadData(profile).catch((caught: unknown) => setError(caught instanceof Error ? caught.message : 'Couldn’t load that risk level.'));
  };

  useEffect(() => {
    loadData()
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : 'Couldn’t load the dashboard.'))
      .finally(() => setLoading(false));
  }, [loadData]);

  useEffect(() => {
    setTab(readHash());
    const onHash = () => setTab(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const selectTab = (id: TabId) => {
    window.location.hash = id;
    setTab(id);
  };

  const run = async (fetchPrices: boolean) => {
    setBusy(true);
    setError(null);
    setLog(fetchPrices ? 'Fetching CAL prices and recalculating…' : 'Recalculating…');
    try {
      const response = await fetch('/api/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budget: Number(budget), riskProfile, years: Number(years), skipUpdate: !fetchPrices }),
      });
      const result = await response.json() as RefreshResult;
      setLog(result.output || 'Done.');
      if (!response.ok || !result.ok) throw new Error('That didn’t work. Open Help → Technical log for details.');
      await loadData();
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : 'That didn’t work.');
    } finally {
      setBusy(false);
    }
  };

  const vm = useMemo(() => (data ? buildViewModel(data) : null), [data]);

  if (loading) return <main className="page"><div className="state-card">Loading your fund planner…</div></main>;
  if (!vm) return <main className="page"><div className="state-card error">{error ?? 'No data found.'}</div></main>;

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">CAL unit trusts · prices up to {vm.latestDate || '-'}</p>
          <h1>Your fund planner</h1>
        </div>
        {STATIC_SITE ? (
          <p className="muted">Public read-only copy, updated automatically each evening.</p>
        ) : (
          <button className="secondary-button" type="button" onClick={() => run(true)} disabled={busy}>
            {busy ? 'Working…' : 'Get latest prices'}
          </button>
        )}
      </header>

      <TabBar active={tab} onSelect={selectTab} />

      {error && <div className="notice is-warn" role="alert"><span className="notice-icon" aria-hidden="true">!</span><div>{error}</div></div>}
      {data?.analysisError && <div className="notice is-warn"><span className="notice-icon" aria-hidden="true">!</span><div>{data.analysisError}</div></div>}

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="panel">
        {tab === 'month' && (
          <ThisMonthTab vm={vm} budget={budget} onBudget={setBudget} riskProfile={riskProfile}
            onRiskProfile={chooseRiskProfile} onRecalculate={() => run(false)} busy={busy} />
        )}
        {tab === 'portfolio' && <PortfolioTab vm={vm} />}
        {tab === 'compare' && <CompareFundsTab vm={vm} />}
        {tab === 'charts' && <PriceChartsTab vm={vm} />}
        {tab === 'economy' && <InflationRatesTab vm={vm} />}
        {tab === 'help' && <HelpTab vm={vm} years={years} onYears={setYears} onRecalculate={() => run(false)} busy={busy} log={log} />}
      </div>

      <footer className="page-footer">A screening tool built on CAL’s published prices, not financial advice.</footer>
    </main>
  );
}
