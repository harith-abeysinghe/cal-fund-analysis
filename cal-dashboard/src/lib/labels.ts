export type FundType = 'liquid' | 'income' | 'growth';

export const FUND_TYPES: FundType[] = ['liquid', 'income', 'growth'];

export const TYPE_LABEL: Record<string, string> = {
  liquid: 'Cash-like',
  income: 'Bonds and deposits',
  growth: 'Shares',
};

/** Short plural noun for "#1 of 4 ___". */
export const TYPE_NOUN: Record<string, string> = {
  liquid: 'cash-like funds',
  income: 'bond funds',
  growth: 'share funds',
};

export const TYPE_LONG: Record<string, string> = {
  liquid: 'Cash-like (money market)',
  income: 'Bonds and deposits (fixed income)',
  growth: 'Shares (equity and balanced)',
};

export const TYPE_BLURB: Record<string, string> = {
  liquid: 'Very low risk and withdrawable any day. Earns roughly what short-term government bills pay.',
  income: 'Lends to the government, banks and companies. Steady growth, small dips when interest rates rise.',
  growth: 'Owns shares on the Colombo Stock Exchange. Higher long-run growth, but can fall 20% or more in a bad year.',
};

export const RISK_LEVELS = [
  { value: 'conservative', label: 'Low', hint: 'No shares. Cash-like and bonds only.' },
  { value: 'balanced', label: 'Medium', hint: 'Mostly bonds, about 20% in shares.' },
  { value: 'growth', label: 'High', hint: 'About half in shares. Needs 5+ years.' },
] as const;

export const riskLabel = (profile: string): string =>
  RISK_LEVELS.find((r) => r.value === profile)?.label ?? profile;

/** "Capital Alliance High Yield Fund" -> "High Yield Fund". */
export const friendlyName = (name: string): string =>
  name.replace(/^Capital Alliance\s+/i, '').replace(/^CAL\s+/i, '').trim();

export type TermKey =
  | 'earningNow' | 'last12m' | 'avg3y' | 'avg5y' | 'biggestDrop' | 'worst12m' | 'extraVsCash'
  | 'fundSize' | 'bumpy' | 'afterInflation' | 'percentPoints' | 'buySellCost' | 'rank'
  | 'movesWithMarket' | 'tbill' | 'fixedDeposit' | 'policyRate' | 'inflation' | 'usdTerms'
  | 'target' | 'beatInflation' | 'notConsidered';

export const GLOSSARY: Record<TermKey, { term: string; text: string }> = {
  earningNow: { term: 'Earning now (per year)', text: 'What the fund earned over the last 30 days, scaled up to a full year. The same figure CAL’s own calculator shows. Best guide to the next few months for cash-like and bond funds.' },
  last12m: { term: 'Last 12 months', text: 'How much the unit price rose or fell over exactly the past 365 days.' },
  avg3y: { term: 'Average per year (3 yrs)', text: 'The steady yearly growth rate that would turn the price 3 years ago into today’s price (also called CAGR).' },
  avg5y: { term: 'Average per year (5 yrs)', text: 'Same as the 3-year average, over 5 years.' },
  biggestDrop: { term: 'Biggest drop (3 yrs)', text: 'The largest fall from a high point to a later low point in the last 3 years. Shows how much you could have been down on paper.' },
  worst12m: { term: 'Worst 12 months ever', text: 'The worst result of any 12-month holding period in the fund’s history. A negative number means you could have lost money over a full year.' },
  extraVsCash: { term: 'Extra vs money market', text: 'How much more (or less) the fund returned over 12 months than the CAL Money Market Fund, the lowest-risk option. A riskier fund should earn extra.' },
  fundSize: { term: 'Fund size', text: 'Total money invested in the fund. Very small funds (under LKR 100 million) are left out because a few large withdrawals can affect them.' },
  bumpy: { term: 'How bumpy', text: 'How much the price jumps around week to week, as a yearly figure (volatility). Bond funds are near 0%; share funds are around 15–20%.' },
  afterInflation: { term: 'After inflation', text: 'Return after removing the rise in prices (real return). Positive means your money buys more than before.' },
  percentPoints: { term: '% points', text: 'The plain difference between two percentages. 11% vs 10% is 1 % point.' },
  buySellCost: { term: 'Buying and selling cost', text: 'The gap between the price you buy at and the price you sell at. Share funds cost about 2% for a round trip, so short holding periods can lose money.' },
  rank: { term: 'Rank among similar funds', text: 'Funds are only compared with funds of the same type. The score mixes current earnings, past returns and how steady the fund has been.' },
  movesWithMarket: { term: 'Moves with the stock market', text: 'How closely the fund follows the Colombo All Share Price Index (ASPI). “Almost exactly” means owning it is close to owning the whole market.' },
  tbill: { term: '12-month Treasury bill', text: 'A 1-year loan to the government. A low-risk alternative to these funds, but your money is locked in until it matures.' },
  fixedDeposit: { term: '12-month fixed deposit', text: 'Average rate banks pay for a 1-year deposit. Locked in for the year, unlike a unit trust.' },
  policyRate: { term: 'Central Bank policy rate', text: 'The rate the Central Bank sets. When it rises, deposit and bond rates usually follow within weeks.' },
  inflation: { term: 'Inflation', text: 'How fast everyday prices in Colombo are rising (CCPI). Your savings need to grow faster than this just to keep their buying power.' },
  usdTerms: { term: 'In US dollars', text: 'Your return after the rupee’s rise or fall against the US dollar, i.e. what your savings are worth in hard currency.' },
  target: { term: 'Target mix', text: 'How your risk level splits money between cash-like funds, bond funds and share funds. New money goes to whatever is furthest below target, so nothing has to be sold.' },
  beatInflation: { term: 'Beat inflation', text: 'Years in which the fund grew faster than prices rose, so your money gained buying power.' },
  notConsidered: { term: 'Not considered', text: 'Funds the screen skips: closed-end funds you can’t buy any day, very small funds, funds with stale prices or less than a year of history.' },
};

/** Plain-language description of a correlation with the stock market. */
export const marketLink = (corr: number | null): string => {
  if (corr === null) return '-';
  if (corr >= 0.9) return 'almost exactly';
  if (corr >= 0.7) return 'closely';
  if (corr >= 0.4) return 'partly';
  return 'not much';
};

/** Replace fund codes with friendly names and jargon with plain words in analysis text. */
export const plainText = (text: string, names: Map<string, string>): string => {
  let out = text;
  for (const [code, name] of names) {
    out = out.replace(new RegExp(`\\b${code}\\b`, 'g'), name);
  }
  return out
    .replace(/(\d)\s?pp\b/g, '$1 % points')
    .replace(/\(pp\)/g, '(% points)')
    .replace(/\bFD\b/g, 'fixed deposit')
    .replace(/\bT-bill\b/g, 'Treasury bill')
    .replace(/\b1Y\b/g, '12-month')
    .replace(/\b([35])Y\b/g, '$1-year')
    .replace(/\bCCPI\b/g, 'inflation')
    .replace(/\bWHT\b/g, 'withholding tax')
    .replace(/\bCAGR\b/g, 'average yearly growth')
    .replace(/\bASPI\b/g, 'stock market index');
};
