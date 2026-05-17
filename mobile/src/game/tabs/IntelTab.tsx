import { StyleSheet, Text, View } from 'react-native';
import { Card, LeanBadge, StatMini } from '../../components/shared';
import { colors, spacing } from '../../theme';

type ParkFactor = {
  hr: number;
  hit: number;
  k: number;
  label: string;
};

type Props = {
  game: {
    stadium?: string;
    home: { abbr?: string };
    weather: {
      roof?: boolean;
      temp?: string | number;
      condition?: string;
      wind?: string;
      humidity?: string;
      rainChance?: string;
      hrFavorable?: boolean;
      live?: boolean;
    };
    umpire: {
      name?: string;
      kRate?: string;
      bbRate?: string;
      tendency?: string;
      rating?: string;
      scorecards?: {
        overallAccuracy?: number;
        accuracyAboveExpected?: number;
      } | null;
    };
    nrfi: {
      lean?: string;
      confidence?: number;
      awayFirst?: { scoredPct?: string; avgRuns?: number };
      homeFirst?: { scoredPct?: string; avgRuns?: number };
      live?: boolean;
    };
    odds: {
      total?: string;
      awayML?: string;
      homeML?: string;
      overOdds?: string;
      underOdds?: string;
      books?: Record<string, { total?: string; overOdds?: string; underOdds?: string; awayML?: string; homeML?: string }>;
    };
  };
  parkFactor: ParkFactor;
};

const BOOKS = ['DK', 'FD', 'CZR', 'MGM'] as const;

export function IntelTab({ game, parkFactor }: Props) {
  const weather = game.weather ?? {};
  const umpire = game.umpire ?? {};
  const nrfi = game.nrfi ?? {};
  const odds = game.odds ?? {};

  return (
    <View style={styles.wrap}>
      <Text style={styles.section}>Weather · {game.stadium}</Text>
      <Card>
        <View style={styles.weatherTop}>
          <View>
            <Text style={styles.temp}>
              {weather.roof ? 'DOME' : `${weather.temp ?? '—'}°F`}
            </Text>
            <Text style={styles.condition}>{weather.condition ?? '—'}</Text>
          </View>
          <LeanBadge
            label={weather.hrFavorable ? 'HR WEATHER' : weather.roof ? 'DOME' : 'WIND'}
            positive={weather.hrFavorable}
            small
          />
        </View>
        <View style={styles.grid}>
          <StatMini label="Wind" value={weather.wind ?? 'N/A'} />
          <StatMini label="Humidity" value={weather.humidity ?? 'N/A'} />
        </View>
        {weather.rainChance ? (
          <Text style={styles.rain}>Rain {weather.rainChance}</Text>
        ) : null}
      </Card>

      <Text style={styles.section}>Park · {game.home.abbr}</Text>
      <Card>
        <Text style={styles.parkTitle}>
          {game.home.abbr} · {parkFactor.label}
        </Text>
        <View style={[styles.grid, { marginTop: 8 }]}>
          <StatMini label="HR" value={`${parkFactor.hr}x`} />
          <StatMini label="Hits" value={`${parkFactor.hit}x`} />
          <StatMini label="K" value={`${parkFactor.k}x`} />
        </View>
      </Card>

      <Text style={styles.section}>Home plate umpire</Text>
      <Card>
        <Text style={styles.umpName}>{umpire.name ?? 'TBD'}</Text>
        <Text style={styles.umpSub}>{umpire.tendency ?? 'Awaiting assignment'}</Text>
        {umpire.scorecards ? (
          <View style={[styles.grid, { marginTop: 8 }]}>
            <StatMini
              label="Accuracy"
              value={
                umpire.scorecards.overallAccuracy != null
                  ? `${umpire.scorecards.overallAccuracy.toFixed(1)}%`
                  : '—'
              }
            />
            <StatMini
              label="vs Exp"
              value={
                umpire.scorecards.accuracyAboveExpected != null
                  ? `${umpire.scorecards.accuracyAboveExpected >= 0 ? '+' : ''}${umpire.scorecards.accuracyAboveExpected.toFixed(2)}%`
                  : '—'
              }
            />
          </View>
        ) : (
          <View style={[styles.grid, { marginTop: 8 }]}>
            <StatMini label="K rate" value={umpire.kRate ?? '—'} />
            <StatMini label="BB rate" value={umpire.bbRate ?? '—'} />
          </View>
        )}
        <LeanBadge
          label={
            umpire.rating === 'pitcher' ? 'PITCHER UMP' : 'NEUTRAL UMP'
          }
          positive={umpire.rating === 'pitcher' ? false : undefined}
          small
        />
      </Card>

      <Text style={styles.section}>NRFI / YRFI</Text>
      <Card>
        <View style={styles.nrfiRow}>
          <Text style={styles.nrfiLean}>{nrfi.lean ?? '—'}</Text>
          {nrfi.confidence != null ? (
            <Text style={styles.nrfiConf}>{nrfi.confidence}% conf</Text>
          ) : null}
        </View>
        {nrfi.awayFirst && nrfi.homeFirst ? (
          <Text style={styles.nrfiDetail}>
            Away 1st: {nrfi.awayFirst.scoredPct} scored · Home 1st:{' '}
            {nrfi.homeFirst.scoredPct} scored
          </Text>
        ) : null}
      </Card>

      <Text style={styles.section}>Odds</Text>
      <Card>
        <Text style={styles.oddsMain}>
          O/U {odds.total ?? '—'} ({odds.overOdds ?? '—'} / {odds.underOdds ?? '—'})
        </Text>
        <Text style={styles.oddsMl}>
          ML {odds.awayML ?? '—'} / {odds.homeML ?? '—'}
        </Text>
        <View style={styles.bookRow}>
          {BOOKS.map((bk) => {
            const b = odds.books?.[bk];
            if (!b?.total && !b?.awayML) return null;
            return (
              <Text key={bk} style={styles.bookChip}>
                {bk} {b.total ? `O/U ${b.total}` : ''}{' '}
                {b.awayML ? `ML ${b.awayML}` : ''}
              </Text>
            );
          })}
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 24 },
  section: {
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 4,
  },
  weatherTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  temp: { fontSize: 32, fontWeight: '800', color: colors.textPrimary },
  condition: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },
  grid: { flexDirection: 'row', gap: 6 },
  rain: { fontSize: 11, color: colors.textSecondary, marginTop: 8 },
  parkTitle: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  umpName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  umpSub: { fontSize: 10, color: colors.textMuted, marginTop: 4, marginBottom: 4 },
  nrfiRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nrfiLean: { fontSize: 18, fontWeight: '800', color: colors.accentGreen },
  nrfiConf: { fontSize: 12, color: colors.textSecondary, fontFamily: 'Courier New' },
  nrfiDetail: { fontSize: 11, color: colors.textSecondary, marginTop: 8, lineHeight: 16 },
  oddsMain: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, fontFamily: 'Courier New' },
  oddsMl: { fontSize: 12, color: colors.textSecondary, marginTop: 6, fontFamily: 'Courier New' },
  bookRow: { marginTop: 10, gap: 4 },
  bookChip: { fontSize: 10, color: colors.accentBlue, fontFamily: 'Courier New' },
});
