import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { buildAiBoardPayload } from '@repo/board/index.js';
import { apiRequest } from '../api/client';
import { getBoardGamePhase } from '../lib/boardHelpers';
import { useApiToken } from './useApiToken';
import { useBoardData } from './useBoardData';

export type EdgePlay = {
  id: string;
  market: string;
  playerName?: string | null;
  name?: string | null;
  team?: string | null;
  gameLabel?: string | null;
  gamePk?: string | number | null;
  lean?: string;
  bookLine?: number | null;
  bookOdds?: number | null;
  simConfidence?: number | null;
  impliedProb?: number | null;
  edge: number;
  aiScore?: number;
  aiReason?: string | null;
};

const MIN_EDGE = 0.08;

function fallbackAiScore(c: { score?: number; simConfidence?: number | null }) {
  return Math.round((c.score ?? 50) * 0.6 + (c.simConfidence ?? 50) * 0.4);
}

export function usePredictPlays() {
  const board = useBoardData();
  const token = useApiToken();

  const payload = useMemo(() => {
    if (!board.activeSlate?.length) return [];
    const built = buildAiBoardPayload(
      board.activeSlate,
      board.livePitcherStats,
      board.liveGameLog,
      board.liveUmpires,
      board.livePlayerProps,
      board.liveTeamStats,
      board.lineups,
      board.liveWeather,
      board.liveHittingLog,
      board.liveStatSplits ?? {},
      board.liveNrfiData,
      board.liveOddsMap,
      board.pitcherArsenal
    );
    return built.map(({ _candidate, ...rest }) => rest);
  }, [
    board.activeSlate,
    board.livePitcherStats,
    board.liveGameLog,
    board.liveUmpires,
    board.livePlayerProps,
    board.liveTeamStats,
    board.lineups,
    board.liveWeather,
    board.liveHittingLog,
    board.liveStatSplits,
    board.liveNrfiData,
    board.liveOddsMap,
    board.pitcherArsenal,
  ]);

  const scoreQuery = useQuery({
    queryKey: ['ai-board-score', payload.map((p) => p.id)],
    queryFn: async () => {
      const data = await apiRequest<{ scores?: Record<string, { aiScore?: number; aiReason?: string | null }> }>(
        '/api/ai-board/score',
        {
          method: 'POST',
          body: JSON.stringify({ candidates: payload }),
          token,
          skipAuthRedirect: true,
        }
      );
      return data;
    },
    enabled: payload.length > 0,
    staleTime: 4 * 60 * 60_000,
    retry: 1,
  });

  const edgePlays = useMemo((): EdgePlay[] => {
    if (!payload.length) return [];
    const scores = scoreQuery.data?.scores ?? {};
    return payload
      .map((c) => ({
        ...c,
        aiScore: scores[c.id]?.aiScore ?? fallbackAiScore(c),
        aiReason: scores[c.id]?.aiReason ?? null,
        edge: c.edge ?? 0,
      }))
      .filter((c) => c.edge != null && c.edge >= MIN_EDGE)
      .sort((a, b) => b.edge - a.edge) as EdgePlay[];
  }, [payload, scoreQuery.data]);

  const upcoming = edgePlays.filter(
    (c) => getBoardGamePhase(c.gamePk ?? '', board.liveSlate) === 'upcoming'
  );
  const locked = edgePlays.filter(
    (c) => getBoardGamePhase(c.gamePk ?? '', board.liveSlate) !== 'upcoming'
  );

  return {
    isLoading: board.isLoading || scoreQuery.isLoading || scoreQuery.isFetching,
    isError: scoreQuery.isError,
    edgePlays,
    upcoming,
    locked,
    refetch: async () => {
      await board.refetch();
      await scoreQuery.refetch();
    },
  };
}
