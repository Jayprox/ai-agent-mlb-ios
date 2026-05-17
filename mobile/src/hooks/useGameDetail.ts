import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { PARK_FACTORS, NEUTRAL_PARK, UMPIRE_STATS } from '@repo/constants.js';
import { apiRequest } from '../api/client';
import { buildLiveGame, type ScheduleGame } from '../lib/slate';
import { mergeGameOdds } from '../lib/odds';

export function useGameDetail(
  gamePk: string | number,
  liveSlate: ScheduleGame[],
  liveOddsMap: Record<string, unknown>
) {
  const scheduleGame = liveSlate.find((g) => String(g.gamePk) === String(gamePk));

  const detailQuery = useQuery({
    queryKey: ['game-detail', gamePk],
    queryFn: async () => {
      const [lineups, umpires, nrfi, linescore, playerProps] = await Promise.all([
        apiRequest(`/api/lineups/${gamePk}`).catch(() => null),
        apiRequest(`/api/umpires/${gamePk}`).catch(() => null),
        apiRequest(`/api/nrfi/${gamePk}`).catch(() => null),
        apiRequest(`/api/linescore/${gamePk}`).catch(() => null),
        apiRequest<{ props?: unknown[] }>(`/api/player-props/${gamePk}`).catch(() => ({
          props: [],
        })),
      ]);

      const pitcherIds = [
        scheduleGame?.probablePitchers?.home?.id,
        scheduleGame?.probablePitchers?.away?.id,
      ].filter(Boolean) as (string | number)[];

      const pitcherStats: Record<string, unknown> = {};
      const pitcherLogs: Record<string, unknown> = {};

      await Promise.all(
        pitcherIds.flatMap((id) => [
          apiRequest(`/api/players/${id}/stats?group=pitching`)
            .then((d) => {
              pitcherStats[String(id)] = d;
            })
            .catch(() => {}),
          apiRequest(`/api/players/${id}/gamelog?group=pitching`)
            .then((d) => {
              pitcherLogs[String(id)] = d;
            })
            .catch(() => {}),
        ])
      );

      return {
        lineups,
        umpires,
        nrfi,
        linescore,
        playerProps,
        pitcherStats,
        pitcherLogs,
      };
    },
    enabled: !!gamePk && !!scheduleGame,
    staleTime: 90_000,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const game = useMemo((): any => {
    if (!scheduleGame) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let built: any = buildLiveGame(scheduleGame);
    built.odds = mergeGameOdds(built, liveOddsMap);

    const d = detailQuery.data;
    if (!d) return built;

    if (d.nrfi) {
      built.nrfi = { ...built.nrfi, ...d.nrfi, live: true };
    }

    const hp = scheduleGame.probablePitchers?.home;
    const ap = scheduleGame.probablePitchers?.away;
    const hpStats = hp?.id ? (d.pitcherStats[String(hp.id)] as Record<string, unknown>) : null;
    const apStats = ap?.id ? (d.pitcherStats[String(ap.id)] as Record<string, unknown>) : null;

    if (hpStats) {
      built.pitcher = {
        ...built.pitcher,
        era: String(hpStats.era ?? built.pitcher.era),
        whip: String(hpStats.whip ?? built.pitcher.whip),
        kPer9: String(hpStats.kPer9 ?? built.pitcher.kPer9),
        bbPer9: String(hpStats.bbPer9 ?? built.pitcher.bbPer9),
        wins: hpStats.wins,
        losses: hpStats.losses,
        k: hpStats.k,
      };
    }
    if (apStats) {
      built.awayPitcher = {
        ...built.awayPitcher,
        era: String(apStats.era ?? built.awayPitcher.era),
        whip: String(apStats.whip ?? built.awayPitcher.whip),
        kPer9: String(apStats.kPer9 ?? built.awayPitcher.kPer9),
        bbPer9: String(apStats.bbPer9 ?? built.awayPitcher.bbPer9),
      };
    }

    const ump = d.umpires as { homePlate?: { name?: string; stats?: unknown } } | null;
    if (ump?.homePlate?.name) {
      const staticStats = UMPIRE_STATS[ump.homePlate.name as keyof typeof UMPIRE_STATS];
      built.umpire = {
        ...built.umpire,
        name: ump.homePlate.name,
        scorecards: ump.homePlate.stats ?? null,
        ...(staticStats
          ? {
              kRate: staticStats.kRate,
              bbRate: staticStats.bbRate,
              tendency: staticStats.tendency,
              rating: staticStats.rating,
            }
          : {}),
      };
    }

    const lu = d.lineups as {
      away?: unknown[];
      home?: unknown[];
      confirmed?: boolean;
      source?: string;
    } | null;
    if (lu) {
      built.lineups = {
        away: lu.away ?? [],
        home: lu.home ?? [],
      };
      built.lineupMeta = {
        confirmed: lu.confirmed ?? false,
        source: lu.source,
      };
    }

    const pp = d.playerProps as { props?: unknown[] } | null;
    if (pp?.props) {
      built.playerProps = pp.props;
    }

    return built;
  }, [scheduleGame, detailQuery.data, liveOddsMap]);

  const parkFactor =
    PARK_FACTORS[scheduleGame?.home?.abbr as keyof typeof PARK_FACTORS] ?? NEUTRAL_PARK;

  return {
    isLoading: detailQuery.isLoading,
    game,
    parkFactor,
    ...detailQuery.data,
    refetch: detailQuery.refetch,
  };
}
