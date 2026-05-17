import { StyleSheet, Text, View } from 'react-native';
import { formatLocalTime } from '@repo/utils.js';
import { colors } from '../../theme';

type Props = {
  gameLabel: string;
  gameTime?: string | null;
  phase?: 'upcoming' | 'live' | 'final' | null;
  children: React.ReactNode;
};

export function BoardGameGroup({ gameLabel, gameTime, phase, children }: Props) {
  const isLocked = phase === 'live' || phase === 'final';

  return (
    <View style={[styles.wrap, phase === 'final' && styles.final]}>
      <View style={styles.header}>
        <Text style={styles.label}>{gameLabel}</Text>
        <View style={styles.headerRight}>
          {gameTime ? (
            <Text style={[styles.time, isLocked && styles.timeMuted]}>
              {formatLocalTime(gameTime)}
            </Text>
          ) : null}
          {phase === 'live' ? (
            <Text style={styles.live}>● LIVE</Text>
          ) : null}
          {phase === 'final' ? <Text style={styles.finalBadge}>FINAL</Text> : null}
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  final: { opacity: 0.85 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 2,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    fontFamily: 'Courier New',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  time: { fontSize: 10, color: colors.accentBlue, fontFamily: 'Courier New' },
  timeMuted: { color: colors.textMuted },
  live: { fontSize: 9, fontWeight: '700', color: colors.accentGreen },
  finalBadge: { fontSize: 9, fontWeight: '700', color: colors.textMuted },
});
