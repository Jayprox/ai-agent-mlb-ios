import { useMemo } from 'react';
import { computePitcherBoard } from '@repo/board/index.js';
import { useBoardData } from './useBoardData';

export type ModelPick = {
  label: string;
  fullName: string;
  score: number;
  market: 'k';
  gameLabel: string;
  lean: string;
  signals: string[];
};

export function useModelPicks() {
  const board = useBoardData();

  const picks = useMemo((): ModelPick[] => {
    if (!board.activeSlate?.length) return [];
    const candidates = computePitcherBoard(
      'k',
      board.activeSlate,
      board.livePitcherStats,
      board.liveGameLog,
      board.liveUmpires,
      board.livePlayerProps,
      board.liveTeamStats,
      board.pitcherArsenal
    ).slice(0, 12);

    return candidates.map((c) => ({
      label: `${(c.name ?? '').split(' ').slice(-1)[0] || c.name} K`,
      fullName: c.name ?? '',
      score: c.score ?? 0,
      market: 'k' as const,
      gameLabel: c.gameLabel ?? '',
      lean: (c.score ?? 0) >= 55 ? 'OVER' : 'UNDER',
      signals: Array.isArray(c.signals) ? c.signals.slice(0, 3) : [],
    }));
  }, [
    board.activeSlate,
    board.livePitcherStats,
    board.liveGameLog,
    board.liveUmpires,
    board.livePlayerProps,
    board.liveTeamStats,
    board.pitcherArsenal,
  ]);

  const high = picks.filter((p) => p.score >= 70);
  const medium = picks.filter((p) => p.score >= 55 && p.score < 70);
  const spec = picks.filter((p) => p.score < 55);

  return {
    isLoading: board.isLoading,
    picks,
    high,
    medium,
    spec,
    refetch: board.refetch,
  };
}
