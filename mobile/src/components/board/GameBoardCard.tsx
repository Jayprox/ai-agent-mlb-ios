import { StyleSheet, Text, View } from 'react-native';
import { formatLocalTime } from '@repo/utils.js';
import { Card, TierBadge } from '../shared';
import { boardScoreColor } from '../../lib/boardHelpers';
import { colors } from '../../theme';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Candidate = any;

type Props = {
  c: Candidate;
  rank: number;
  displayScore: number;
  leanColor: string;
  gameStatus?: string | null;
  gameHit?: boolean | null;
  summaryText?: string | null;
  onPress?: () => void;
};

export function GameBoardCard({
  c,
  rank,
  displayScore,
  leanColor,
  gameStatus,
  gameHit,
  summaryText,
  onPress,
}: Props) {
  const sc = boardScoreColor(displayScore);

  return (
    <Card
      onPress={onPress}
      style={[
        gameHit === true && styles.borderHit,
        gameHit === false && styles.borderMiss,
      ]}
    >
      <View style={styles.row}>
        <View style={styles.rankCol}>
          <View style={styles.rankBox}>
            <Text style={styles.rank}>{rank}</Text>
          </View>
          <Text style={[styles.score, { color: sc }]}>{displayScore}</Text>
        </View>
        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text style={styles.matchup}>
              {c.away?.abbr ?? '?'} @ {c.home?.abbr ?? '?'}
            </Text>
            <TierBadge tier="algorithmic" />
            {c.gameTime ? (
              <Text style={styles.time}>{formatLocalTime(c.gameTime)}</Text>
            ) : null}
            {gameStatus ? (
              <Text
                style={[
                  styles.status,
                  gameStatus === 'LIVE' && styles.statusLive,
                ]}
              >
                {gameStatus}
              </Text>
            ) : null}
            {gameHit === true ? <Text style={styles.hit}>✓ HIT</Text> : null}
            {gameHit === false ? <Text style={styles.miss}>✗ MISS</Text> : null}
          </View>
          {c.homeSP?.name ? (
            <Text style={styles.sp}>
              {c.home?.abbr} SP: {c.homeSP.name}
            </Text>
          ) : null}
          {summaryText ? (
            <Text style={styles.summary}>{summaryText}</Text>
          ) : null}
        </View>
        <View style={styles.side}>
          <View style={[styles.leanBox, { borderColor: `${leanColor}55` }]}>
            <Text style={[styles.lean, { color: leanColor }]}>
              {c.leanAbbr ?? c.lean}
            </Text>
            {c.line ? (
              <Text style={[styles.line, { color: leanColor }]}>{c.line}</Text>
            ) : null}
          </View>
          <Text style={styles.tapHint}>tap for why</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  rankCol: { alignItems: 'center', gap: 2 },
  rankBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rank: { fontSize: 10, fontWeight: '700', color: colors.textMuted },
  score: { fontSize: 14, fontWeight: '900', fontFamily: 'Courier New' },
  body: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  matchup: { fontSize: 13, fontWeight: '800', color: colors.textPrimary, fontFamily: 'Courier New' },
  time: { fontSize: 9, color: colors.accentBlue, fontFamily: 'Courier New' },
  status: {
    fontSize: 8,
    fontWeight: '800',
    color: colors.textMuted,
    backgroundColor: colors.surface2,
    paddingHorizontal: 5,
    borderRadius: 4,
  },
  statusLive: { color: colors.accentGreen },
  hit: { fontSize: 8, fontWeight: '800', color: colors.accentGreen },
  miss: { fontSize: 8, fontWeight: '800', color: colors.accentRed },
  sp: { fontSize: 9, color: colors.textSecondary, marginTop: 4 },
  summary: { fontSize: 10, color: '#d1d5db', fontStyle: 'italic', marginTop: 6, lineHeight: 15 },
  side: { alignItems: 'flex-end', gap: 4 },
  leanBox: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },
  lean: { fontSize: 12, fontWeight: '900', fontFamily: 'Courier New' },
  line: { fontSize: 8, fontFamily: 'Courier New', marginTop: 1 },
  tapHint: { fontSize: 8, color: '#4b5563' },
  borderHit: { borderLeftWidth: 3, borderLeftColor: colors.accentGreen },
  borderMiss: { borderLeftWidth: 3, borderLeftColor: colors.accentRed },
});
