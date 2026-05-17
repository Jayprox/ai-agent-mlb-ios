import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../shared';
import type { EdgePlay } from '../../hooks/usePredictPlays';
import { colors } from '../../theme';

const MARKET_META: Record<string, { label: string; color: string }> = {
  k: { label: 'K Prop', color: colors.accentBlue },
  outs: { label: 'Outs', color: colors.accentPurple },
  hr: { label: 'HR', color: '#fb923c' },
  hits: { label: 'Hits', color: colors.simGreen },
  f5ml: { label: 'F5 ML', color: colors.accentAmber },
};

type Props = {
  play: EdgePlay;
  gradeResult?: boolean | null;
};

export function EdgeCard({ play, gradeResult }: Props) {
  const meta = MARKET_META[play.market] ?? { label: play.market, color: colors.textMuted };
  const edgePts = Math.round(play.edge * 100);
  const edgeColor = edgePts >= 15 ? colors.accentGreen : colors.accentAmber;
  const simPct =
    play.simConfidence != null ? `${Math.round(play.simConfidence)}%` : '—';
  const bookPct =
    play.impliedProb != null
      ? `${Math.round(play.impliedProb * 100)}%`
      : '—';
  const displayName = play.playerName ?? play.name ?? play.gameLabel ?? '—';
  const borderColor =
    gradeResult === true
      ? colors.accentGreen
      : gradeResult === false
        ? colors.accentRed
        : undefined;

  return (
    <Card style={borderColor ? { borderColor } : undefined}>
      <View style={styles.header}>
        {play.market === 'f5ml' ? (
          <Text style={styles.name}>{play.gameLabel}</Text>
        ) : (
          <>
            <Text style={styles.name} numberOfLines={1}>
              {displayName}
            </Text>
            {play.team ? (
              <View style={styles.teamBadge}>
                <Text style={styles.teamText}>{play.team}</Text>
              </View>
            ) : null}
          </>
        )}
        <View style={[styles.marketBadge, { borderColor: `${meta.color}66` }]}>
          <Text style={[styles.marketText, { color: meta.color }]}>{meta.label}</Text>
        </View>
        {gradeResult === true ? (
          <View style={styles.hitBadge}>
            <Text style={styles.hitText}>✓ HIT</Text>
          </View>
        ) : null}
        {gradeResult === false ? (
          <View style={styles.missBadge}>
            <Text style={styles.missText}>✗ MISS</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.line}>
        {play.lean} {play.bookLine != null ? play.bookLine : '—'}
        {play.bookOdds != null ? (
          <Text style={styles.odds}>
            {' '}
            ({play.bookOdds > 0 ? '+' : ''}
            {play.bookOdds})
          </Text>
        ) : null}
      </Text>

      <View style={styles.metrics}>
        <View style={styles.metricBox}>
          <Text style={styles.metricVal}>{simPct}</Text>
          <Text style={styles.metricLbl}>SIM</Text>
        </View>
        <Text style={styles.vs}>vs</Text>
        <View style={styles.metricBox}>
          <Text style={styles.metricVal}>{bookPct}</Text>
          <Text style={styles.metricLbl}>BOOK</Text>
        </View>
        <View style={[styles.edgeBox, { borderColor: `${edgeColor}66` }]}>
          <Text style={[styles.edgeVal, { color: edgeColor }]}>+{edgePts}pts</Text>
          <Text style={[styles.edgeLbl, { color: edgeColor }]}>EDGE</Text>
        </View>
      </View>

      {play.aiReason ? (
        <Text style={styles.reason}>{play.aiReason}</Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  name: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textPrimary,
    flexShrink: 1,
  },
  teamBadge: {
    backgroundColor: '#374151',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  teamText: { fontSize: 9, fontWeight: '700', color: '#000' },
  marketBadge: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  marketText: { fontSize: 8, fontWeight: '700' },
  hitBadge: {
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.35)',
    backgroundColor: 'rgba(34,197,94,0.12)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  hitText: { fontSize: 8, fontWeight: '800', color: colors.accentGreen },
  missBadge: {
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  missText: { fontSize: 8, fontWeight: '800', color: colors.accentRed },
  line: {
    fontSize: 10,
    color: colors.textSecondary,
    marginBottom: 8,
    fontFamily: 'Courier New',
  },
  odds: { color: colors.textMuted },
  metrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  metricBox: {
    backgroundColor: '#141726',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 50,
    alignItems: 'center',
  },
  metricVal: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textSecondary,
    fontFamily: 'Courier New',
  },
  metricLbl: { fontSize: 7, color: colors.textMuted, letterSpacing: 0.5 },
  vs: { fontSize: 10, fontWeight: '700', color: colors.textMuted },
  edgeBox: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
    backgroundColor: 'rgba(251,191,36,0.08)',
  },
  edgeVal: { fontSize: 12, fontWeight: '900', fontFamily: 'Courier New' },
  edgeLbl: { fontSize: 7, opacity: 0.7, letterSpacing: 0.5 },
  reason: {
    marginTop: 8,
    fontSize: 10,
    color: '#d1d5db',
    fontStyle: 'italic',
    lineHeight: 16,
  },
});
