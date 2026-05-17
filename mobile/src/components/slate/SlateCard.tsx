import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatLocalTime } from '@repo/utils.js';
import { GameStatusBadge, LeanBadge } from '../shared';
import { lineMoveLabel } from '../../lib/odds';
import { colors, radii } from '../../theme';

type LiveScore = {
  awayScore?: number;
  homeScore?: number;
  inning?: number | null;
  halfInning?: string;
};

type Props = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  game: any;
  onPress: () => void;
  liveScore?: LiveScore | null;
  injuredIds: Set<string>;
};

export function SlateCard({ game, onPress, liveScore, injuredIds }: Props) {
  const odds = game.odds ?? {};
  const total = odds.total ?? '—';
  const awayML = odds.awayML;
  const homeML = odds.homeML;
  const lineMove = odds.lineMove ?? 'none';
  const moveLabel = lineMoveLabel(lineMove);

  const status = game.status ?? 'Scheduled';
  const isInProgress = status === 'In Progress' || status === 'Warmup';
  const isFinal = status === 'Final' || status === 'Game Over';
  const isDelayed = String(status).startsWith('Delayed');
  const isPostponed =
    status === 'Postponed' || status === 'Cancelled' || status === 'Suspended';

  const awaySp = game.awayPitcher?.name?.split(' ').pop();
  const homeSp = game.pitcher?.name?.split(' ').pop();
  const nrfiConf = game.nrfi?.confidence ?? 0;
  const showNrfi = game.nrfi?.lean === 'NRFI' && nrfiConf >= 62;

  const spInjured =
    injuredIds.has(String(game.pitcher?.id)) ||
    injuredIds.has(String(game.awayPitcher?.id));

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.top}>
        <View style={styles.left}>
          <View style={styles.matchupRow}>
            <Text style={styles.matchup}>
              {game.away?.abbr}{' '}
              <Text style={styles.at}>@</Text> {game.home?.abbr}
            </Text>
            {isInProgress ? <GameStatusBadge status="LIVE" /> : null}
            {isFinal ? <GameStatusBadge status="FINAL" /> : null}
            {isDelayed ? <Text style={styles.delay}>DELAY</Text> : null}
            {isPostponed ? <Text style={styles.delay}>PPD</Text> : null}
          </View>
          {isInProgress && liveScore ? (
            <Text style={styles.liveScore}>
              {liveScore.awayScore}–{liveScore.homeScore}{' '}
              {liveScore.halfInning === 'bottom' ? '▼' : '▲'}
              {liveScore.inning}
            </Text>
          ) : null}
          {isFinal && liveScore ? (
            <Text style={styles.finalScore}>
              {liveScore.awayScore}–{liveScore.homeScore} FINAL
            </Text>
          ) : null}
          <Text style={styles.meta}>
            {formatLocalTime(game.gameTime) ?? game.time} · {game.stadium}
          </Text>
          {(awaySp || homeSp) && (
            <Text style={styles.sp}>
              SP {game.away?.abbr} {awaySp ?? '—'} vs {game.home?.abbr} {homeSp ?? '—'}
            </Text>
          )}
        </View>
        <View style={styles.right}>
          <Text style={styles.ou}>O/U {total}</Text>
          {awayML && homeML ? (
            <Text style={styles.ml}>
              {awayML} / {homeML}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.badges}>
        {game.weather?.roof ? (
          <LeanBadge label="DOME" small />
        ) : game.weather?.temp ? (
          <LeanBadge
            label={`${game.weather.temp}°`}
            positive={game.weather.hrFavorable}
            small
          />
        ) : null}
        {showNrfi ? <LeanBadge label="NRFI" positive small /> : null}
        {moveLabel ? (
          <LeanBadge
            label={moveLabel}
            positive={lineMove === 'over'}
            small
          />
        ) : null}
        {spInjured ? <LeanBadge label="⚠ SP IL" positive={false} small /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: 12,
    marginBottom: 8,
  },
  pressed: { opacity: 0.9 },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  left: { flex: 1 },
  matchupRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  matchup: { fontSize: 14, fontWeight: '800', color: colors.textPrimary },
  at: { color: colors.textMuted, fontWeight: '400' },
  meta: { fontSize: 10, color: colors.textMuted, marginTop: 2 },
  sp: { fontSize: 9, color: colors.textSecondary, marginTop: 3, fontFamily: 'Courier New' },
  liveScore: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: 'Courier New',
    marginTop: 2,
  },
  finalScore: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: 'Courier New',
    marginTop: 2,
  },
  delay: { fontSize: 8, fontWeight: '700', color: colors.accentAmber },
  right: { alignItems: 'flex-end' },
  ou: { fontSize: 11, fontWeight: '700', color: colors.textPrimary },
  ml: { fontSize: 10, color: colors.accentGreen, fontFamily: 'Courier New', marginTop: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
});
