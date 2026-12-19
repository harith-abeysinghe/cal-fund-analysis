'use client';

import { GLOSSARY, TYPE_BLURB, TYPE_LONG, FUND_TYPES, type TermKey } from '../../lib/labels';
import type { ViewModel } from '../../lib/model';
import { STATIC_SITE } from '../../lib/site';

type Props = {
  vm: ViewModel;
  years: string;
  onYears: (value: string) => void;
  onRecalculate: () => void;
  busy: boolean;
  log: string;
};

export function HelpTab({ vm, years, onYears, onRecalculate, busy, log }: Props) {
  return (
    <div className="stack">
      <section className="card">
        <h2>What the words mean</h2>
        <dl className="glossary">
          {(Object.keys(GLOSSARY) as TermKey[]).map((key) => (
            <div key={key}><dt>{GLOSSARY[key].term}</dt><dd>{GLOSSARY[key].text}</dd></div>
          ))}
        </dl>
      </section>

      <section className="grid two">
        <div className="card">
          <h2>How funds are ranked</h2>
          <ul className="insights">
            {FUND_TYPES.map((t) => <li key={t}><b>{TYPE_LONG[t]}:</b> {TYPE_BLURB[t]}</li>)}
            <li>Each fund is only compared with funds of its own type, never a share fund against a bond fund.</li>
            <li>Cash-like and bond funds are scored mostly on what they earn now and over 12 months, plus how steady they have been.</li>
            <li>Share funds are scored on 3- and 5-year growth, how well the growth paid for the ups and downs, and their biggest drop.</li>
            <li>Closed-end funds, very small funds, and funds with stale or short price history are left out.</li>
          </ul>
        </div>
        <div className="card">
          <h2>Where the numbers come from</h2>
          <ul className="insights">
            <li>Unit prices: CAL’s public rates feed, every day since 2014 (the same data behind <a href="https://cal.lk/unittrust/calculator/#calc" target="_blank" rel="noreferrer">CAL’s calculator</a>).</li>
            <li>Stock market index: the Colombo Stock Exchange (<a href="https://www.cse.lk" target="_blank" rel="noreferrer">cse.lk</a>), collected daily.</li>
            <li>Inflation, interest rates and the exchange rate: Central Bank of Sri Lanka releases, entered by hand with a source link on each row.</li>
            {STATIC_SITE
              ? <li>Personal holdings are never part of this public copy. They stay in <code>portfolio.local.json</code> on your own computer.</li>
              : <li>Your holdings: <code>portfolio.local.json</code> on this computer only. It is never uploaded.</li>}
            <li>Latest price in this view: {vm.latestDate || '-'}.</li>
          </ul>
        </div>
      </section>

      {!STATIC_SITE && <section className="card">
        <h2>Advanced settings</h2>
        <div className="controls">
          <label className="field">
            <span>Years to project ahead</span>
            <input type="number" min={1} max={40} value={years} onChange={(e) => onYears(e.target.value)} />
          </label>
          <button className="primary-button" type="button" onClick={onRecalculate} disabled={busy}>{busy ? 'Working…' : 'Recalculate'}</button>
        </div>
        <details className="more section-gap">
          <summary>Technical log from the last run</summary>
          <pre>{log || 'Nothing run yet in this session.'}</pre>
        </details>
      </section>}

      {vm.analysis?.disclaimer && <p className="note disclaimer">{vm.analysis.disclaimer}</p>}
    </div>
  );
}
