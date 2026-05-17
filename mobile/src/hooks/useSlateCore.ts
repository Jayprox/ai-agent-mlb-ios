import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { apiRequest } from '../api/client';
import { buildActiveSlate, type ScheduleGame } from '../lib/slate';
import { mergeGameOdds } from '../lib/odds';

type OddsResponse = { map?: Record<string, unknown> };
type InjuryTx = { playerId?: number | string };
type LiveScore = {
  awayScore?: number;
  homeScore?: number;
  inning?: number | null;
  halfInning?: string;
  firstInning?: { away?: number | null; home?: number | null };
};

async function fetchSchedule(): Promise<ScheduleGame[]> {
  const games = await apiRequest<ScheduleGame[]>('/api/schedule');
  return Array.isArray(games) ? games : [];
}

async function fetchOddsMap() {
  const data = await apiRequest<OddsResponse>('/api/odds');
  return data?.map ?? {};
}

async function fetchInjuryIds(): Promise<Set<string>> {
  try {
    const data = await apiRequest<{ injuries?: InjuryTx[] } | InjuryTx[]>('/api/injuries');
    const list = Array.isArray(data) ? data : data?.injuries ?? [];
    return new Set(list.map((t) => String(t.playerId)).filter(Boolean));
  } catch {
    return new Set();
  }
}

async function enrichSlate(slate: ScheduleGame[]) {
  const liveScores: Record<string, LiveScore> = {};
  const nrfiMap: Record<string, { lean?: string; confidence?: number }> = {};

  await Promise.all(
    slate.map(async (g) => {
      const pk = String(g.gamePk);
      const status = g.status ?? '';
      const isLive = status === 'In Progress' || status === 'Warmup';
      const isFinal = status === 'Final' || status === 'Game Over';

      if (isLive || isFinal) {
        try {
          const ls = await apiRequest<LiveScore>(`/api/linescore/${g.gamePk}`);
          if (ls) liveScores[pk] = ls;
        } catch {
          /* optional */
        }
      }

      try {
        const nrfi = await apiRequest<{ lean?: string; confidence?: number }>(
          `/api/nrfi/${g.gamePk}`
        );
        if (nrfi) nrfiMap[pk] = nrfi;
      } catch {
        /* optional */
      }
    })
  );

  return { liveScores, nrfiMap };
}

export function useSlateCore() {
  const scheduleQuery = useQuery({
    queryKey: ['schedule'],
    queryFn: fetchSchedule,
    staleTime: 2 * 60_000,
    refetchInterval: 2 * 60_000,
  });

  const oddsQuery = useQuery({
    queryKey: ['odds'],
    queryFn: fetchOddsMap,
    staleTime: 10 * 60_000,
  });

  const injuriesQuery = useQuery({
    queryKey: ['injuries'],
    queryFn: fetchInjuryIds,
    staleTime: 30 * 60_000,
  });

  const enrichQuery = useQuery({
    queryKey: ['slate-enrich', scheduleQuery.data?.map((g) => g.gamePk)],
    queryFn: () => enrichSlate(scheduleQuery.data ?? []),
    enabled: (scheduleQuery.data?.length ?? 0) > 0,
    staleTime: 60_000,
    refetchInterval: 60_000,
  });

  const slateGames = useMemo(() => {
    const oddsMap = oddsQuery.data ?? {};
    const nrfiMap = enrichQuery.data?.nrfiMap ?? {};
    const base = buildActiveSlate(scheduleQuery.data ?? [], {});

    return base.map((game) => {
      const sg = scheduleQuery.data?.find(
        (g) => String(g.gamePk) === String(game.gamePk)
      );
      const pk = String(game.gamePk);
      const nrfi = nrfiMap[pk];
      return {
        ...game,
        status: sg?.status ?? game.status,
        odds: mergeGameOdds(game, oddsMap),
        nrfi: nrfi
          ? { ...game.nrfi, lean: nrfi.lean, confidence: nrfi.confidence, live: true }
          : game.nrfi,
      };
    });
  }, [scheduleQuery.data, oddsQuery.data, enrichQuery.data]);

  return {
    isLoading: scheduleQuery.isLoading || enrichQuery.isLoading,
    isError: scheduleQuery.isError,
    slateGames,
    liveSlate: scheduleQuery.data ?? [],
    liveOddsMap: oddsQuery.data ?? {},
    liveScores: enrichQuery.data?.liveScores ?? {},
    injuredIds: injuriesQuery.data ?? new Set<string>(),
    refetch: async () => {
      await scheduleQuery.refetch();
      await oddsQuery.refetch();
      await enrichQuery.refetch();
    },
  };
}
