import { StyleSheet, Text, View } from 'react-native';

type Props = {
  hits: number;
  total: number;
};

export function TabHitBadge({ hits, total }: Props) {
  const hasHits = hits > 0;
  return (
    <View style={[styles.badge, hasHits ? styles.badgeHit : styles.badgeMiss]}>
      <Text style={[styles.text, hasHits ? styles.textHit : styles.textMiss]}>
        {hits}/{total} hit
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -7,
    right: -5,
    borderRadius: 999,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  badgeHit: { backgroundColor: '#22c55e' },
  badgeMiss: { backgroundColor: '#374151' },
  text: { fontSize: 7, fontWeight: '900', fontFamily: 'Courier New' },
  textHit: { color: '#03140a' },
  textMiss: { color: '#d1d5db' },
});
