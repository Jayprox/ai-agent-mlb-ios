/** Map /api/schedule game → shape expected by board compute functions */

export type ScheduleGame = {
  gamePk: number | string;
  id?: number | string;
  status?: string;
  time?: string;
  gameTime?: string | null;
  stadium?: string;
  away: { id?: number; name?: string; abbr?: string };
  home: { id?: number; name?: string; abbr?: string };
  probablePitchers?: {
    home?: PitcherStub | null;
    away?: PitcherStub | null;
  };
};

type PitcherStub = {
  id?: number | string;
  name?: string;
  team?: string;
  number?: string;
  hand?: string;
};

const EMPTY_PITCHER = {
  name: 'TBD',
  team: '—',
  number: '—',
  hand: '?',
  era: '—',
  whip: '—',
  kPer9: '—',
  bbPer9: '—',
  avgIP: '—',
  avgK: '—',
  avgPC: '—',
  avgER: '—',
  season: {},
  arsenal: [] as unknown[],
};

function mkPitcher(p: PitcherStub | null | undefined) {
  if (!p?.id) return { ...EMPTY_PITCHER };
  return {
    id: p.id,
    name: p.name ?? 'TBD',
    team: p.team ?? '?',
    number: p.number ?? '?',
    hand: p.hand ?? '?',
    era: '—',
    whip: '—',
    kPer9: '—',
    bbPer9: '—',
    avgIP: '—',
    avgK: '—',
    avgPC: '—',
    avgER: '—',
    season: {},
    arsenal: [] as unknown[],
  };
}

export function buildLiveGame(sg: ScheduleGame) {
  const hp = sg.probablePitchers?.home;
  const ap = sg.probablePitchers?.away;
  return {
    id: sg.gamePk,
    gamePk: sg.gamePk,
    away: sg.away,
    home: sg.home,
    gameTime: sg.gameTime ?? null,
    time: sg.time,
    status: sg.status ?? 'Scheduled',
    stadium: sg.stadium,
    location: '',
    weather: {
      condition: '—',
      wind: '—',
      humidity: '—',
      rainChance: '—',
      roof: false,
      hrFavorable: false,
      live: false,
    },
    umpire: {
      name: 'TBD',
      kRate: '—',
      bbRate: '—',
      tendency: 'Awaiting assignment',
      rating: 'neutral',
    },
    odds: { lineMove: 'none' },
    nrfi: { lean: 'NRFI', confidence: 50 },
    bullpen: { grade: '—', gradeColor: '#6b7280' },
    pitcher: mkPitcher(hp),
    awayPitcher: mkPitcher(ap),
    probablePitchers: sg.probablePitchers,
    batter: { name: '—', team: '—', hand: '?', avg: '—', ops: '—' },
    lineups: { away: [], home: [] },
    props: [],
  };
}

export function buildActiveSlate(
  liveSlate: ScheduleGame[],
  liveWeather: Record<string, { hrFavorable?: boolean }>
) {
  return liveSlate.map((sg) => {
    const built = buildLiveGame(sg);
    if (liveWeather[String(sg.gamePk)]) {
      built.weather = { ...built.weather, ...liveWeather[String(sg.gamePk)] };
    }
    return built;
  });
}
