import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

type Props = { title: string; note: string };

export function PlaceholderTab({ title, note }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: spacing.sectionGap },
  title: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  note: { fontSize: 13, color: colors.textSecondary, marginTop: 8, lineHeight: 20 },
});
