'use client';

export const TABS = [
  { id: 'month', label: 'This month' },
  { id: 'portfolio', label: 'My portfolio' },
  { id: 'compare', label: 'Compare funds' },
  { id: 'charts', label: 'Price charts' },
  { id: 'economy', label: 'Inflation and rates' },
  { id: 'help', label: 'Help' },
] as const;

export type TabId = (typeof TABS)[number]['id'];

export const isTabId = (value: string): value is TabId => TABS.some((t) => t.id === value);

export function TabBar({ active, onSelect }: { active: TabId; onSelect: (id: TabId) => void }) {
  return (
    <nav className="tabbar" role="tablist" aria-label="Dashboard sections">
      {TABS.map((tab) => (
        <button key={tab.id} id={`tab-${tab.id}`} type="button" role="tab" aria-selected={active === tab.id}
          aria-controls={`panel-${tab.id}`} className={active === tab.id ? 'tab on' : 'tab'} onClick={() => onSelect(tab.id)}>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
