import { StyleSheet, Text, View } from 'react-native';
import { formatLocalTime } from '@repo/utils.js';
import { Card, GameStatusBadge, LeanBadge, RankScoreColumn, TierBadge } from '../shared';
import { colors } from '../../theme';
import { boardScoreColor, pitcherBoardHit } from '../../lib/boardHelpers';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Candidate = any;

type Props = {
  c: Candidate;
  rank: number;
  boardTab: 'k' | 'outs';
  boardGameStatus?: string | null;
  todayResult?: { k?: number; outs?: number; live?: boolean };
  summaryText?: string | null;
  onPress?: () => void;
};

export function PitcherBoardCard({
  c,
  rank,
  boardTab,
  boardGameStatus,
  todayResult,
  summaryText,
  onPress,
}: Props) {
  const sc = boardScoreColor(c.score ?? 0);
  const propLineValue = c.propLine?.line ?? c.suggestedLine;
  const boardLean = (c.score ?? 0) >= 55 ? 'OVER' : 'UNDER';
  const positive = boardLean === 'OVER';
  const hit = pitcherBoardHit(c, todayResult, boardTab, propLineValue);
  const hasResult = todayResult && !todayResult.live;

  return (
    <Card
      onPress={onPress}
      style={[
        hit === true && styles.borderHit,
        hit === false && styles.borderMiss,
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
            <TierBadge tier="algorithmic" />
            <Text style={styles.team}>{c.team}</Text>
            <GameStatusBadge status={boardGameStatus} />
            {hasResult && hit === true ? (
              <Text style={styles.hitBadge}>
                ✓ {boardTab === 'k' ? `${todayResult?.k}K` : `${todayResult?.outs} outs`}
              </Text>
            ) : null}
            {hasResult && hit === false ? (
              <Text style={styles.missBadge}>✗ miss</Text>
            ) : null}
          </View>
          <Text style={styles.meta}>
            vs {c.facingTeam} · {c.gameLabel}
            {c.gameTime ? ` ${formatLocalTime(c.gameTime)}` : ''}
          </Text>
          <View style={styles.stats}>
            {c.era !== '—' ? <Text style={styles.stat}>{c.era} ERA</Text> : null}
            {boardTab === 'k' && c.k9 !== '—' ? (
              <Text style={styles.stat}>{c.k9} K/9</Text>
            ) : null}
            {c.avgIP !== '—' ? <Text style={styles.stat}>{c.avgIP} IP/gs</Text> : null}
          </View>
          {propLineValue != null ? (
            <View style={styles.leanRow}>
              <Text style={styles.line}>
                {boardTab === 'k' ? 'K' : 'Outs'} O{propLineValue}
              </Text>
              <LeanBadge label={boardLean} positive={positive} small />
            </View>
          ) : null}
          {summaryText ? (
            <Text style={styles.summary}>{summaryText}</Text>
          ) : null}
        </View>
        <View style={styles.side}>
          <View style={[styles.leanBox, positive ? styles.leanOver : styles.leanUnder]}>
            <Text style={[styles.leanText, positive ? styles.over : styles.under]}>
              {boardLean}
            </Text>
            <Text style={styles.lineSmall}>{propLineValue ?? '—'}</Text>
          </View>
          <Text style={styles.tapHint}>tap for why</Text>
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
  hitBadge: { fontSize: 8, fontWeight: '800', color: colors.accentGreen },
  missBadge: { fontSize: 8, fontWeight: '800', color: colors.accentRed },
  meta: { fontSize: 9, color: colors.textMuted, marginTop: 2 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 5 },
  stat: { fontSize: 10, color: colors.textSecondary, fontFamily: 'Courier New', fontWeight: '700' },
  leanRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 },
  line: { fontSize: 9, color: colors.textSecondary, fontFamily: 'Courier New' },
  summary: { fontSize: 10, color: '#d1d5db', fontStyle: 'italic', marginTop: 6, lineHeight: 15 },
  side: { alignItems: 'flex-end', gap: 4 },
  leanBox: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, minWidth: 54, alignItems: 'center' },
  leanOver: { backgroundColor: 'rgba(34,197,94,0.12)', borderWidth: 1, borderColor: 'rgba(34,197,94,0.35)' },
  leanUnder: { backgroundColor: 'rgba(239,68,68,0.12)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.35)' },
  leanText: { fontSize: 12, fontWeight: '900', fontFamily: 'Courier New' },
  over: { color: colors.accentGreen },
  under: { color: colors.accentRed },
  lineSmall: { fontSize: 8, fontFamily: 'Courier New', marginTop: 1 },
  tapHint: { fontSize: 8, color: '#4b5563' },
  borderHit: { borderLeftWidth: 3, borderLeftColor: colors.accentGreen },
  borderMiss: { borderLeftWidth: 3, borderLeftColor: colors.accentRed },
});
