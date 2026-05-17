import { StyleSheet, Text, View } from 'react-native';
import { LeanBadge } from '../shared';
import type { ModelPick } from '../../hooks/useModelPicks';
import { colors, scoreColor } from '../../theme';

type Props = {
  pick: ModelPick;
  rank: number;
};

export function ModelPickRow({ pick, rank }: Props) {
  const sc = scoreColor(pick.score);
  return (
    <View style={styles.row}>
      <Text style={[styles.rank, { color: sc }]}>{rank}</Text>
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={styles.label}>{pick.label}</Text>
          <Text style={[styles.score, { color: sc }]}>{pick.score}</Text>
        </View>
        <Text style={styles.game}>{pick.gameLabel}</Text>
        <View style={styles.footer}>
          <LeanBadge
            label={pick.lean}
            positive={pick.lean === 'OVER'}
            small
          />
          {pick.signals[0] ? (
            <Text style={styles.signal} numberOfLines={1}>
              {pick.signals[0]}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(251,191,36,0.08)',
  },
  rank: {
    fontSize: 12,
    fontWeight: '900',
    width: 18,
    fontFamily: 'Courier New',
  },
  body: { flex: 1 },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  score: {
    fontSize: 14,
    fontWeight: '900',
    fontFamily: 'Courier New',
  },
  game: {
    fontSize: 9,
    color: colors.textMuted,
    marginTop: 2,
    fontFamily: 'Courier New',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  signal: {
    flex: 1,
    fontSize: 9,
    color: colors.textSecondary,
  },
});
