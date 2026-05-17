import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../../theme';

type Props = {
  status?: 'LIVE' | 'FINAL' | string | null;
};

export function GameStatusBadge({ status }: Props) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status !== 'LIVE') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [status, pulse]);

  if (status === 'LIVE') {
    return (
      <View style={styles.liveWrap}>
        <Animated.View style={[styles.liveDot, { opacity: pulse }]} />
        <Text style={styles.liveText}>LIVE</Text>
      </View>
    );
  }

  if (status === 'FINAL') {
    return (
      <View style={styles.finalWrap}>
        <Text style={styles.finalText}>FINAL</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  liveWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    borderRadius: radii.badge,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.accentRed,
  },
  liveText: {
    fontSize: 8,
    fontWeight: '700',
    color: colors.accentRed,
    fontFamily: 'Courier New',
    letterSpacing: 0.5,
  },
  finalWrap: {
    backgroundColor: 'rgba(107,114,128,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(107,114,128,0.3)',
    borderRadius: radii.badge,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  finalText: {
    fontSize: 8,
    fontWeight: '700',
    color: colors.textMuted,
    fontFamily: 'Courier New',
    letterSpacing: 0.5,
  },
});
