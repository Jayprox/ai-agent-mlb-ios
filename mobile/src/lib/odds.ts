/** Merge live odds map entry onto a schedule game for display */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getOddsKey(game: { away?: { name?: string }; home?: { name?: string } }) {
  return `${game.away?.name ?? ''}|${game.home?.name ?? ''}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mergeGameOdds(game: any, oddsMap: Record<string, any>) {
  const live = oddsMap[getOddsKey(game)];
  if (!live) return game.odds ?? {};
  return {
    ...(game.odds ?? {}),
    awayML: live.awayML ?? game.odds?.awayML,
    homeML: live.homeML ?? game.odds?.homeML,
    total: live.total ?? game.odds?.total,
    overOdds: live.overOdds ?? game.odds?.overOdds,
    underOdds: live.underOdds ?? game.odds?.underOdds,
    awaySpread: live.awaySpread ?? game.odds?.awaySpread,
    homeSpread: live.homeSpread ?? game.odds?.homeSpread,
    lineMove:
      live.totalMoveDir === 'up'
        ? 'over'
        : live.totalMoveDir === 'down'
          ? 'under'
          : game.odds?.lineMove ?? 'none',
    books: live.books ?? {},
    live: true,
  };
}

export function lineMoveLabel(lineMove: string | undefined) {
  if (lineMove === 'over') return '↑ OVER';
  if (lineMove === 'under') return '↓ UNDER';
  return null;
}
