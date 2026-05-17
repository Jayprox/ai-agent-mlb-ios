import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme';

type Props = {
  label: string;
  value: string | number;
  color?: string | null;
};

export function StatMini({ label, value, color }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={[styles.value, color ? { color } : null]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.surface2,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    minWidth: 0,
  },
  value: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    fontFamily: 'Courier New',
  },
  label: {
    fontSize: 8,
    color: colors.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
