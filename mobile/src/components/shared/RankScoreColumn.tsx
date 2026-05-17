import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, simConfidenceColor } from '../../theme';

type Props = {
  rank: number;
  score: number;
  scoreColor: string;
  simConfidence?: number | null;
};

export function RankScoreColumn({
  rank,
  score,
  scoreColor: sc,
  simConfidence,
}: Props) {
  return (
    <View style={styles.col}>
      <View style={styles.rankBox}>
        <Text style={styles.rankText}>{rank}</Text>
      </View>
      <Text style={[styles.score, { color: sc }]}>{score}</Text>
      {simConfidence != null ? (
        <View style={styles.simBox}>
          <Text
            style={[
              styles.simValue,
              { color: simConfidenceColor(simConfidence) },
            ]}
          >
            {simConfidence}%
          </Text>
          <Text style={styles.simLabel}>SIM</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  col: {
    alignItems: 'center',
    gap: 2,
    flexShrink: 0,
  },
  rankBox: {
    width: 22,
    height: 22,
    borderRadius: radii.rank,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  rankText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
  },
  score: {
    fontSize: 14,
    fontWeight: '900',
    fontFamily: 'Courier New',
    lineHeight: 16,
  },
  simBox: {
    alignItems: 'center',
    backgroundColor: '#141726',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sim,
    paddingVertical: 4,
    paddingHorizontal: 7,
    minWidth: 36,
  },
  simValue: {
    fontSize: 12,
    fontWeight: '800',
    fontFamily: 'Courier New',
  },
  simLabel: {
    fontSize: 7,
    color: '#4b5563',
    marginTop: 1,
  },
});
