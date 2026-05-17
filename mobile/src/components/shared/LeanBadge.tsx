import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '../../theme';

type Props = {
  label: string;
  positive?: boolean;
  small?: boolean;
  color?: string;
};

function rgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function LeanBadge({ label, positive, small, color: customColor }: Props) {
  const color =
    customColor ??
    (positive === true
      ? colors.accentGreen
      : positive === false
        ? colors.accentRed
        : colors.accentAmber);
  const bg = customColor ? rgba(customColor, 0.08) : positive === true ? 'rgba(34,197,94,0.12)' : positive === false ? 'rgba(239,68,68,0.12)' : 'rgba(245,158,11,0.12)';
  const border = customColor ? rgba(customColor, 0.27) : positive === true ? 'rgba(34,197,94,0.4)' : positive === false ? 'rgba(239,68,68,0.4)' : 'rgba(245,158,11,0.4)';

  return (
    <View
      style={[
        styles.badge,
        small && styles.badgeSmall,
        { backgroundColor: bg, borderColor: border },
      ]}
    >
      <View style={[styles.dot, small && styles.dotSmall, { backgroundColor: color }]} />
      <Text style={[styles.label, small && styles.labelSmall, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: radii.badge,
    paddingVertical: 4,
    paddingHorizontal: 11,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingVertical: 2,
    paddingHorizontal: 7,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotSmall: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'Courier New',
  },
  labelSmall: {
    fontSize: 9,
  },
});
