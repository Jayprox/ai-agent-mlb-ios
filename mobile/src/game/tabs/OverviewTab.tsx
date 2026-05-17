import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card, LeanBadge, StatMini } from '../../components/shared';
import { colors, spacing } from '../../theme';

type Pitcher = {
  id?: string | number;
  name?: string;
  team?: string;
  number?: string;
  hand?: string;
  era?: string;
  whip?: string;
  kPer9?: string;
  bbPer9?: string;
  avgIP?: string;
};

type Props = {
  game: {
    away: { abbr?: string };
    home: { abbr?: string };
    pitcher: Pitcher;
    awayPitcher: Pitcher;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pitcherLogs: Record<string, any>;
};

export function OverviewTab({ game, pitcherLogs }: Props) {
  const [side, setSide] = useState<'home' | 'away'>('home');

  const active = side === 'home' ? game.pitcher : game.awayPitcher;
  const facing = side === 'home' ? game.away.abbr : game.home.abbr;
  const log = active?.id ? pitcherLogs[String(active.id)] : null;
  const k9 = parseFloat(String(active.kPer9 ?? ''));
  const kLean =
    !Number.isNaN(k9) && k9 >= 8.5
      ? { label: 'K LEAN OVER', positive: true }
      : !Number.isNaN(k9) && k9 < 5.5
        ? { label: 'K LEAN UNDER', positive: false }
        : null;

  return (
    <View>
      <View style={styles.toggle}>
        {(['away', 'home'] as const).map((s) => (
          <Pressable
            key={s}
            style={[styles.toggleBtn, side === s && styles.toggleActive]}
            onPress={() => setSide(s)}
          >
            <Text style={[styles.toggleText, side === s && styles.toggleTextActive]}>
              {s === 'home' ? game.home.abbr : game.away.abbr} SP
            </Text>
          </Pressable>
        ))}
      </View>

      <Card>
        <View style={styles.pitcherHeader}>
          <View style={styles.numBadge}>
            <Text style={styles.num}>{active.number ?? '#'}</Text>
          </View>
          <View style={styles.pitcherMeta}>
            <Text style={styles.pitcherName}>{active.name ?? 'TBD'}</Text>
            <Text style={styles.pitcherSub}>
              {active.team} · {active.hand}HP · vs {facing}
            </Text>
          </View>
          {kLean ? <LeanBadge label={kLean.label} positive={kLean.positive} small /> : null}
        </View>

        <View style={styles.stats}>
          <StatMini label="ERA" value={active.era ?? '—'} />
          <StatMini label="WHIP" value={active.whip ?? '—'} />
          <StatMini label="K/9" value={active.kPer9 ?? '—'} color={colors.accentGreen} />
          <StatMini label="BB/9" value={active.bbPer9 ?? '—'} />
        </View>

        {log?.avgIP ? (
          <Text style={styles.logLine}>Avg IP/gs: {log.avgIP}</Text>
        ) : null}
        {log?.games?.length ? (
          <Text style={styles.logLine}>
            Last {Math.min(3, log.games.length)} starts ·{' '}
            {log.games
              .slice(0, 3)
              .map((g: { k?: number }) => `${g.k ?? 0}K`)
              .join(', ')}
          </Text>
        ) : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', gap: 8, marginBottom: spacing.cardGap },
  toggleBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surface2,
  },
  toggleActive: {
    backgroundColor: colors.accentGreen,
  },
  toggleText: {
    fontWeight: '700',
    fontSize: 11,
    color: colors.textMuted,
  },
  toggleTextActive: { color: '#000' },
  pitcherHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  numBadge: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  num: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  pitcherMeta: { flex: 1 },
  pitcherName: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  pitcherSub: { fontSize: 9, color: colors.textMuted, marginTop: 2 },
  stats: { flexDirection: 'row', gap: 6 },
  logLine: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 10,
    fontFamily: 'Courier New',
  },
});
