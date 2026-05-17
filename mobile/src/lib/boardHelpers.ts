import { summarizeOutcomes } from '@repo/utils.js';
import { scoreColor as themeScoreColor } from '../theme';

export type BoardTab = 'hr' | 'hits' | 'k' | 'outs' | 'games';
export type GameSubTab =
  | 'nrfi'
  | 'total'
  | 'spread'
  | 'ml'
  | 'f5ml'
  | 'f5spread';

export type ScheduleGame = {
  gamePk: number | string;
  status?: string;
};

export function getBoardGamePhase(
  gamePk: number | string,
  liveSlate: ScheduleGame[]
): 'upcoming' | 'live' | 'final' {
  const game = liveSlate.find((g) => String(g.gamePk) === String(gamePk));
  const s = game?.status ?? '';
  if (s === 'Final' || s === 'Game Over' || s === 'Completed Early') return 'final';
  if (s === 'In Progress' || s === 'Warmup') return 'live';
  return 'upcoming';
}

export function boardScoreColor(score: number): string {
  if (score >= 70) return '#22c55e';
  if (score >= 55) return '#fbbf24';
  if (score >= 40) return '#ef4444';
  return themeScoreColor(score);
}

export function parseIpToOuts(ip: string | undefined | null): number {
  if (!ip) return 0;
  const [w, f = '0'] = String(ip).split('.');
  return parseInt(w, 10) * 3 + parseInt(f, 10);
}

export type GameGroup<T> = {
  gamePk: string | number;
  gameLabel: string;
  gameTime: string | null;
  candidates: T[];
};

export function groupCandidatesByGame<T extends { gamePk: unknown; gameLabel?: string; gameTime?: string | null }>(
  candidates: T[]
): GameGroup<T>[] {
  const groups: Record<string, GameGroup<T>> = {};
  candidates.forEach((c) => {
    const key = String(c.gamePk);
    if (!groups[key]) {
      groups[key] = {
        gamePk: c.gamePk as string | number,
        gameLabel: c.gameLabel ?? key,
        gameTime: c.gameTime ?? null,
        candidates: [],
      };
    }
    groups[key].candidates.push(c);
  });
  return Object.values(groups).sort((a, b) => {
    const ta = a.gameTime ? Date.parse(a.gameTime) : Infinity;
    const tb = b.gameTime ? Date.parse(b.gameTime) : Infinity;
    return ta - tb;
  });
}

export function pitcherBoardHit(
  c: { score?: number },
  todayResult: { k?: number; outs?: number; live?: boolean } | undefined,
  boardTab: 'k' | 'outs',
  propLine: number | null | undefined
): boolean | null {
  if (!todayResult || todayResult.live) return null;
  if (propLine == null) return null;
  const leanOver = (c.score ?? 0) >= 55;
  if (boardTab === 'k') {
    return leanOver ? (todayResult.k ?? 0) > propLine : (todayResult.k ?? 0) < propLine;
  }
  return leanOver ? (todayResult.outs ?? 0) > propLine : (todayResult.outs ?? 0) < propLine;
}

export function batterTabHitSummary(
  tab: 'hr' | 'hits',
  candidates: Array<{ id?: unknown; gamePk?: unknown }>,
  liveSlate: ScheduleGame[],
  liveBoardResults: Record<string, { hr?: number; h?: number; ab?: number; live?: boolean }>
) {
  return summarizeOutcomes(candidates, (c: { id?: unknown; gamePk?: unknown }) => {
    const phase = getBoardGamePhase(c.gamePk as string | number, liveSlate);
    if (phase !== 'final') return null;
    const r = liveBoardResults[String(c.id)];
    if (!r || (r.ab ?? 0) === 0) return null;
    if (tab === 'hr') return (r.hr ?? 0) > 0;
    return (r.h ?? 0) > 0;
  });
}

export function gameBoardOutcome(
  type: GameSubTab,
  item: { lean?: string; gamePk?: unknown },
  finalTotalRuns: number | null
): boolean | null {
  if (finalTotalRuns == null) return null;
  const lean = item.lean;
  if (type === 'nrfi') return finalTotalRuns === 0 ? lean === 'NRFI' : lean === 'YRFI';
  if (type === 'total') {
    const line = parseFloat(String((item as { line?: string }).line ?? ''));
    if (!Number.isFinite(line)) return null;
    return lean === 'OVER' ? finalTotalRuns > line : finalTotalRuns < line;
  }
  return null;
}
