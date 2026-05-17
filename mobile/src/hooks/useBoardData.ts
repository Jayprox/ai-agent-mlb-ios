import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { apiRequest } from '../api/client';
import { buildActiveSlate, type ScheduleGame } from '../lib/slate';
import { parseIpToOuts } from '../lib/boardHelpers';

type OddsResponse = {
  map?: Record<string, unknown>;
  eventIdMap?: Record<string, string>;
};

async function fetchSchedule(): Promise<ScheduleGame[]> {
  const games = await apiRequest<ScheduleGame[]>('/api/schedule');
  return Array.isArray(games) ? games : [];
}

async function fetchOddsMap(): Promise<Record<string, unknown>> {
  const data = await apiRequest<OddsResponse>('/api/odds');
  return data?.map ?? {};
}

async function enrichBoardData(slate: ScheduleGame[]) {
  const lineups: Record<string, unknown> = {};
  const livePlayerProps: Record<string, { props?: unknown[] }> = {};
  const liveUmpires: Record<string, unknown> = {};
  const liveNrfiData: Record<string, unknown> = {};
  const liveWeather: Record<string, { hrFavorable?: boolean }> = {};
  const livePitcherStats: Record<string, unknown> = {};
  const liveGameLog: Record<string, unknown> = {};
  const liveTeamStats: Record<string, Record<string, unknown>> = {};
  const liveHittingLog: Record<string, unknown> = {};
  const liveBoardResults: Record<
    string,
    { h?: number; hr?: number; ab?: number; k?: number; outs?: number; live?: boolean }
  > = {};

  const pitcherIds = new Set<string>();
  slate.forEach((g) => {
    [g.probablePitchers?.home?.id, g.probablePitchers?.away?.id].forEach((id) => {
      if (id != null) pitcherIds.add(String(id));
    });
  });

  await Promise.all(
    slate.map(async (g) => {
      const pk = String(g.gamePk);
      const [lu, pp, ump, nrfi] = await Promise.all([
        apiRequest(`/api/lineups/${g.gamePk}`).catch(() => null),
        apiRequest<{ props?: unknown[] }>(`/api/player-props/${g.gamePk}`).catch(() => ({
          props: [],
        })),
        apiRequest(`/api/umpires/${g.gamePk}`).catch(() => null),
        apiRequest(`/api/nrfi/${g.gamePk}`).catch(() => null),
      ]);
      if (lu) lineups[pk] = lu;
      livePlayerProps[pk] = pp ?? { props: [] };
      if (ump) liveUmpires[pk] = ump;
      if (nrfi) liveNrfiData[pk] = nrfi;

      const status = g.status ?? '';
      const isLive = status === 'In Progress' || status === 'Warmup';
      const isFinal = status === 'Final' || status === 'Game Over';
      if (isLive || isFinal) {
        try {
          const box = await apiRequest<{
            batting?: Record<string, { id?: string; h?: number; hr?: number; ab?: number }[]>;
            pitching?: Record<string, { id?: string; k?: number; ip?: string }[]>;
            isFinal?: boolean;
          }>(`/api/boxscore/${g.gamePk}`);
          const resultLive = !box?.isFinal && isLive;
          (['away', 'home'] as const).forEach((side) => {
            (box?.batting?.[side] ?? []).forEach((b) => {
              if (b?.id) {
                liveBoardResults[b.id] = {
                  h: b.h ?? 0,
                  hr: b.hr ?? 0,
                  ab: b.ab ?? 0,
                  live: resultLive,
                };
              }
            });
            (box?.pitching?.[side] ?? []).forEach((p) => {
              if (p?.id) {
                liveBoardResults[p.id] = {
                  ...liveBoardResults[p.id],
                  k: p.k ?? 0,
                  outs: parseIpToOuts(p.ip),
                  live: resultLive,
                };
              }
            });
          });
        } catch {
          /* boxscore optional */
        }
      }

      [g.away?.id, g.home?.id].forEach((teamId, i) => {
        const abbr = i === 0 ? g.away?.abbr : g.home?.abbr;
        if (teamId && abbr && !liveTeamStats[abbr]) {
          void apiRequest(`/api/team-stats/${teamId}`)
            .then((d) => {
              if (d && typeof d === 'object') liveTeamStats[abbr] = d as Record<string, unknown>;
            })
            .catch(() => {});
        }
      });
    })
  );

  await Promise.all(
    [...pitcherIds].flatMap((id) => [
      apiRequest(`/api/players/${id}/stats?group=pitching`)
        .then((d) => {
          livePitcherStats[id] = d;
        })
        .catch(() => {}),
      apiRequest(`/api/players/${id}/gamelog?group=pitching`)
        .then((d) => {
          liveGameLog[id] = d;
        })
        .catch(() => {}),
    ])
  );

  const batterIds: string[] = [];
  Object.values(lineups).forEach((lu) => {
    const lineup = lu as { away?: { id?: string }[]; home?: { id?: string }[] };
    [...(lineup.away ?? []), ...(lineup.home ?? [])].forEach((b) => {
      if (b?.id) batterIds.push(String(b.id));
    });
  });

  if (batterIds.length) {
    try {
      const batch = await apiRequest<{ results?: Record<string, unknown> }>(
        '/api/players/gamelogs/batch',
        {
          method: 'POST',
          body: JSON.stringify({
            playerIds: [...new Set(batterIds)],
            group: 'hitting',
          }),
        }
      );
      if (batch?.results) Object.assign(liveHittingLog, batch.results);
    } catch {
      /* batch optional */
    }
  }

  return {
    lineups,
    livePlayerProps,
    liveUmpires,
    liveNrfiData,
    liveWeather,
    livePitcherStats,
    liveGameLog,
    liveTeamStats,
    liveHittingLog,
    liveStatSplits: {} as Record<string, unknown>,
    liveBoardResults,
    pitcherArsenal: {} as Record<string, unknown>,
  };
}

export function useBoardData() {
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
    enabled: (scheduleQuery.data?.length ?? 0) > 0,
  });

  const enrichmentQuery = useQuery({
    queryKey: ['board-enrichment', scheduleQuery.data?.map((g) => g.gamePk)],
    queryFn: () => enrichBoardData(scheduleQuery.data ?? []),
    enabled: (scheduleQuery.data?.length ?? 0) > 0,
    staleTime: 90_000,
  });

  const liveSlate = scheduleQuery.data ?? [];

  const activeSlate = useMemo(
    () =>
      buildActiveSlate(
        liveSlate,
        enrichmentQuery.data?.liveWeather ?? {}
      ),
    [liveSlate, enrichmentQuery.data?.liveWeather]
  );

  const isLoading =
    scheduleQuery.isLoading ||
    enrichmentQuery.isLoading ||
    enrichmentQuery.isFetching;

  const refetch = async () => {
    await scheduleQuery.refetch();
    await oddsQuery.refetch();
    await enrichmentQuery.refetch();
  };

  return {
    isLoading,
    isError: scheduleQuery.isError,
    error: scheduleQuery.error,
    liveSlate,
    activeSlate,
    liveOddsMap: oddsQuery.data ?? {},
    ...enrichmentQuery.data,
    lineups: enrichmentQuery.data?.lineups ?? {},
    livePlayerProps: enrichmentQuery.data?.livePlayerProps ?? {},
    liveUmpires: enrichmentQuery.data?.liveUmpires ?? {},
    liveNrfiData: enrichmentQuery.data?.liveNrfiData ?? {},
    liveWeather: enrichmentQuery.data?.liveWeather ?? {},
    livePitcherStats: enrichmentQuery.data?.livePitcherStats ?? {},
    liveGameLog: enrichmentQuery.data?.liveGameLog ?? {},
    liveTeamStats: enrichmentQuery.data?.liveTeamStats ?? {},
    liveHittingLog: enrichmentQuery.data?.liveHittingLog ?? {},
    liveStatSplits: enrichmentQuery.data?.liveStatSplits ?? {},
    liveBoardResults: enrichmentQuery.data?.liveBoardResults ?? {},
    pitcherArsenal: enrichmentQuery.data?.pitcherArsenal ?? {},
    refetch,
  };
}
