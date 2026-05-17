import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/shared';
import { colors, spacing } from '../../theme';

type Batter = {
  name?: string;
  order?: number;
  hand?: string;
  pos?: string;
  avg?: string;
  ops?: string;
};

type LineupData = {
  away?: Batter[];
  home?: Batter[];
  confirmed?: boolean;
  source?: string;
};

type Props = {
  game: {
    away: { abbr?: string };
    home: { abbr?: string };
    pitcher?: { name?: string };
    awayPitcher?: { name?: string };
  };
  lineups: LineupData | null;
};

export function LineupTab({ game, lineups }: Props) {
  const [side, setSide] = useState<'away' | 'home'>('away');

  const confirmed = lineups?.confirmed === true;
  const isRoster = lineups?.source === 'roster';
  const lineup = side === 'away' ? lineups?.away ?? [] : lineups?.home ?? [];
  const facingName =
    side === 'away'
      ? game.pitcher?.name ?? 'Home SP'
      : game.awayPitcher?.name ?? 'Away SP';
  const teamAbbr = side === 'away' ? game.away.abbr : game.home.abbr;
  const displayLineup = confirmed || isRoster ? lineup : [];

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
              {s === 'away' ? `${game.away.abbr} Batting` : `${game.home.abbr} Batting`}
            </Text>
            {confirmed ? (
              <Text style={[styles.badge, side === s && styles.badgeActive]}>LIVE</Text>
            ) : null}
            {!confirmed && isRoster ? (
              <Text style={[styles.badgeMuted, side === s && styles.badgeActive]}>
                ROSTER
              </Text>
            ) : null}
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>
        {isRoster
          ? `${teamAbbr} Roster (Lineup Pending)`
          : `${teamAbbr} vs ${facingName}`}
      </Text>

      {!confirmed && !isRoster ? (
        <Card>
          <Text style={styles.pending}>
            Lineup not confirmed yet. Check back closer to first pitch.
          </Text>
        </Card>
      ) : displayLineup.length === 0 ? (
        <Card>
          <Text style={styles.pending}>No batters available.</Text>
        </Card>
      ) : (
        <Card>
          {displayLineup.map((b, i) => (
            <View
              key={`${b.name}-${i}`}
              style={[
                styles.row,
                i < displayLineup.length - 1 && styles.rowBorder,
              ]}
            >
              <Text style={styles.order}>{b.order ?? i + 1}</Text>
              <View style={styles.batter}>
                <Text style={styles.name}>{b.name ?? '—'}</Text>
                <Text style={styles.meta}>
                  {b.pos ?? '—'} · {b.hand ?? '?'}
                  {b.avg ? ` · ${b.avg}` : ''}
                  {b.ops ? ` OPS ${b.ops}` : ''}
                </Text>
              </View>
            </View>
          ))}
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', gap: 6, marginBottom: spacing.cardGap },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: colors.accentGreen,
    borderColor: colors.accentGreen,
  },
  toggleText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  toggleTextActive: { color: '#000' },
  badge: {
    marginTop: 4,
    fontSize: 7,
    fontWeight: '700',
    color: colors.accentGreen,
  },
  badgeMuted: {
    marginTop: 4,
    fontSize: 7,
    fontWeight: '700',
    color: colors.textMuted,
  },
  badgeActive: { color: '#000' },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  pending: { fontSize: 11, color: colors.textMuted, lineHeight: 17 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  order: {
    width: 20,
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    fontFamily: 'Courier New',
  },
  batter: { flex: 1 },
  name: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  meta: { fontSize: 9, color: colors.textMuted, marginTop: 2 },
});
