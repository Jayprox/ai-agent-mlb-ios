import type { BoardTab, GameSubTab } from './boardHelpers';

const MARKET_LABELS: Record<string, string> = {
  hr: 'HR Board',
  hits: 'Hits Board',
  k: 'K Board',
  outs: 'Outs Board',
  nrfi: 'NRFI',
  total: 'Totals',
  spread: 'Run Line',
  ml: 'Moneyline',
  f5ml: 'F5 Moneyline',
  f5spread: 'F5 Run Line',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function buildSummaryRequest(c: any, type: BoardTab | GameSubTab) {
  const score = c?.score ?? null;
  const scoreTier =
    score == null ? 'mid' : score >= 75 ? 'high' : score >= 55 ? 'mid' : 'low';

  const positives = [
  ...(Array.isArray(c?.signals) ? c.signals.slice(0, 2) : []),
  ...(Array.isArray(c?.factors)
    ? c.factors
        .filter((f: { pts?: number }) => (f?.pts ?? 0) > 0)
        .slice(0, 2)
        .map((f: { detail?: string; label?: string }) => f?.detail ?? f?.label)
        .filter(Boolean)
    : []),
  ].slice(0, 2);

  const negatives = Array.isArray(c?.factors)
    ? c.factors
        .filter((f: { pts?: number }) => (f?.pts ?? 0) < 0)
        .slice(0, 2)
        .map((f: { detail?: string; label?: string }) => f?.detail ?? f?.label)
        .filter(Boolean)
    : [];

  const bookLine =
    c?.propLine?.books?.DK?.line ??
    c?.propLine?.books?.FD?.line ??
    c?.propLine?.line ??
    c?.suggestedLine ??
    c?.line ??
    null;

  const awayAbbr = c?.away?.abbr ?? null;
  const homeAbbr = c?.home?.abbr ?? null;

  return {
    id: `board:${type}:${c?.id ?? c?.gamePk}:${score ?? 'na'}`,
    market: MARKET_LABELS[type] ?? String(type),
    lean: c?.leanAbbr ?? c?.lean ?? (score != null && score >= 55 ? 'OVER' : 'UNDER'),
    score,
    scoreTier,
    positives,
    negatives,
    caution: negatives[0] ?? null,
    matchup:
      awayAbbr && homeAbbr ? `${awayAbbr} (away) @ ${homeAbbr} (home)` : c?.gameLabel ?? null,
    signals: Array.isArray(c?.signals) ? c.signals.slice(0, 4) : [],
    name: c?.name ?? null,
    hand: c?.hand ?? null,
    facingTeam: c?.facingTeam ?? null,
    avgK3: c?.avgK3 ?? null,
    avgIP: c?.avgIP ?? null,
    era: c?.era ?? null,
    whip: c?.whip ?? null,
    umpire: c?.umpire ?? null,
    umpireRating: c?.umpireRating ?? null,
    bookLine,
    windFav: c?.windFav ?? null,
    order: c?.order ?? null,
  };
}
