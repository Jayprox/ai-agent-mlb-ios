import { StyleSheet, Text, View } from 'react-native';
import { formatLocalTime } from '@repo/utils.js';
import { Card, GameStatusBadge, RankScoreColumn } from '../shared';
import { colors, scoreColor } from '../../theme';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Candidate = any;

type Props = {
  c: Candidate;
  rank: number;
  boardTab: 'hr' | 'hits';
  boardGameStatus?: string | null;
  todayResult?: { h?: number; hr?: number; ab?: number };
  summaryText?: string | null;
  onPress?: () => void;
};

export function BatterBoardCard({
  c,
  rank,
  boardTab,
  boardGameStatus,
  todayResult,
  summaryText,
  onPress,
}: Props) {
  const sc = scoreColor(c.score ?? 0);
  const isHr = boardTab === 'hr';
  const hasResult = todayResult && (todayResult.ab ?? 0) > 0;
  const gotHR = hasResult && (todayResult?.hr ?? 0) > 0;
  const gotHit = hasResult && (todayResult?.h ?? 0) > 0 && !gotHR;
  const l5 = Array.from({ length: 5 }, (_, j) => c.hitRate?.[j] ?? null);

  return (
    <Card
      onPress={onPress}
      style={[
        gotHR && styles.borderHr,
        !isHr && gotHit && styles.borderHit,
        !isHr && boardGameStatus === 'FINAL' && hasResult && !gotHit && !gotHR && styles.borderMiss,
      ]}
    >
      <View style={styles.row}>
        <RankScoreColumn
          rank={rank}
          score={c.score}
          scoreColor={sc}
          simConfidence={c.simConfidence}
        />
        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{c.name}</Text>
            <Text style={styles.team}>{c.team}</Text>
            {c.order != null ? <Text style={styles.order}>#{c.order}</Text> : null}
            <GameStatusBadge status={boardGameStatus} />
            {gotHR ? <Text style={styles.hrBadge}>⚾ HR</Text> : null}
            {!isHr && gotHit ? <Text style={styles.hitBadge}>✓ HIT</Text> : null}
          </View>
          <Text style={styles.meta}>
            vs {c.pitcher} ({c.pitcherHand}HP) · {c.gameLabel}
            {c.gameTime ? ` ${formatLocalTime(c.gameTime)}` : ''}
          </Text>
          <View style={styles.stats}>
            {c.avg !== '—' ? <Text style={styles.stat}>{c.avg} AVG</Text> : null}
            {isHr && c.hr > 0 ? <Text style={styles.stat}>{c.hr} HR</Text> : null}
            {c.ops !== '—' ? <Text style={styles.stat}>{c.ops} OPS</Text> : null}
          </View>
          <View style={styles.dots}>
            {l5.map((v, j) => (
              <View
                key={j}
                style={[
                  styles.dot,
                  v === 1 && styles.dotHit,
                  v === 0 && styles.dotOut,
                  v === null && styles.dotEmpty,
                ]}
              />
            ))}
            {c.propLine ? (
              <Text style={styles.propLine}>
                {isHr ? 'HR' : 'H'} O{c.propLine.line}
              </Text>
            ) : null}
          </View>
          {summaryText ? (
            <Text style={styles.summary}>{summaryText}</Text>
          ) : null}
        </View>
        <View style={styles.why}>
          <Text style={[styles.whyScore, { color: sc }]}>{c.score}</Text>
          <Text style={[styles.whyLabel, { color: sc }]}>WHY?</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  body: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  name: { fontSize: 13, fontWeight: '800', color: colors.textPrimary },
  team: {
    fontSize: 9,
    fontWeight: '700',
    color: '#000',
    backgroundColor: '#374151',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  order: { fontSize: 9, color: colors.textMuted },
  hrBadge: { fontSize: 8, fontWeight: '800', color: colors.accentAmber },
  hitBadge: { fontSize: 8, fontWeight: '800', color: colors.accentGreen },
  meta: { fontSize: 9, color: colors.textMuted, marginTop: 2 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 5 },
  stat: { fontSize: 10, color: colors.textSecondary, fontFamily: 'Courier New', fontWeight: '700' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotHit: { backgroundColor: colors.accentGreen },
  dotOut: { backgroundColor: '#374151' },
  dotEmpty: { backgroundColor: '#1e2030', borderWidth: 1, borderColor: '#374151' },
  propLine: { fontSize: 9, color: colors.accentBlue, fontFamily: 'Courier New' },
  summary: { fontSize: 10, color: '#d1d5db', fontStyle: 'italic', marginTop: 6, lineHeight: 15 },
  why: {
    width: 44,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 5,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  whyScore: { fontSize: 13, fontWeight: '800', fontFamily: 'Courier New' },
  whyLabel: { fontSize: 7, fontWeight: '700', fontFamily: 'Courier New', opacity: 0.7 },
  borderHr: { borderLeftWidth: 3, borderLeftColor: colors.accentAmber },
  borderHit: { borderLeftWidth: 3, borderLeftColor: colors.accentGreen },
  borderMiss: { borderLeftWidth: 3, borderLeftColor: colors.accentRed },
});
