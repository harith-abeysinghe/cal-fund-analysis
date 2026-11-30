'use client';

import type { ReactNode } from 'react';
import { GLOSSARY, type TermKey } from '../lib/labels';

/** A "?" bubble that explains a term on hover or keyboard focus. */
export function InfoTip({ term }: { term: TermKey }) {
  const entry = GLOSSARY[term];
  return (
    <span className="info" tabIndex={0} role="note" aria-label={`${entry.term}: ${entry.text}`}>
      ?
      <span className="info-tip" aria-hidden="true"><b>{entry.term}</b>{entry.text}</span>
    </span>
  );
}

/** A label followed by its explanation tooltip. */
export function Term({ term, children }: { term: TermKey; children?: ReactNode }) {
  return <span className="term">{children ?? GLOSSARY[term].term}<InfoTip term={term} /></span>;
}

/** Friendly fund name with its CAL code as a small muted tag. */
export function FundName({ name, code, held }: { name: string; code: string; held?: boolean }) {
  return (
    <span className="fund-name">
      <span>{name}</span>
      <span className="code">{code}</span>
      {held && <span className="pill own">You own it</span>}
    </span>
  );
}

export function Stat({ label, value, sub, toneClass }: { label: ReactNode; value: ReactNode; sub?: ReactNode; toneClass?: string }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <strong className={toneClass}>{value}</strong>
      {sub && <small>{sub}</small>}
    </div>
  );
}

export function Notice({ kind = 'info', children }: { kind?: 'info' | 'warn' | 'good'; children: ReactNode }) {
  const icon = kind === 'warn' ? '!' : kind === 'good' ? '✓' : 'i';
  return <div className={`notice is-${kind}`}><span className="notice-icon" aria-hidden="true">{icon}</span><div>{children}</div></div>;
}

export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value}
          className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="card empty">{children}</div>;
}
