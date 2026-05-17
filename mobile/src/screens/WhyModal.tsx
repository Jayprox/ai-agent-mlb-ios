import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radii } from '../theme';

type WhyPayload = {
  c: Record<string, unknown>;
  type: string;
  rank: number;
  summaryText?: string | null;
};

type Props = {
  visible: boolean;
  payload: WhyPayload | null;
  onClose: () => void;
};

export function WhyModal({ visible, payload, onClose }: Props) {
  if (!payload) return null;
  const { c, type, rank, summaryText } = payload;
  const signals = Array.isArray(c.signals) ? (c.signals as string[]) : [];
  const factors = Array.isArray(c.factors)
    ? (c.factors as { label?: string; detail?: string; pts?: number }[])
    : [];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <Text style={styles.title}>
            #{rank} · {String(c.name ?? c.gameLabel ?? 'Pick')}
          </Text>
          <Text style={styles.sub}>
            {type.toUpperCase()} · Score {String(c.score ?? '—')}
            {c.simConfidence != null ? ` · SIM ${c.simConfidence}%` : ''}
          </Text>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {summaryText ? (
              <View style={styles.block}>
                <Text style={styles.blockLabel}>Summary</Text>
                <Text style={styles.summary}>{summaryText}</Text>
              </View>
            ) : null}

            {signals.length > 0 ? (
              <View style={styles.block}>
                <Text style={styles.blockLabel}>Signals</Text>
                {signals.map((s, i) => (
                  <Text key={i} style={styles.bullet}>
                    • {s}
                  </Text>
                ))}
              </View>
            ) : null}

            {factors.length > 0 ? (
              <View style={styles.block}>
                <Text style={styles.blockLabel}>Factors</Text>
                {factors.map((f, i) => (
                  <Text key={i} style={styles.bullet}>
                    {f.pts != null && f.pts > 0 ? '+' : ''}
                    {f.pts ?? 0} {f.label}: {f.detail ?? ''}
                  </Text>
                ))}
              </View>
            ) : null}
          </ScrollView>

          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: '78%',
    paddingHorizontal: 16,
    paddingBottom: 28,
    paddingTop: 10,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 17, fontWeight: '800', color: colors.textPrimary },
  sub: { fontSize: 11, color: colors.textSecondary, marginTop: 4, marginBottom: 12 },
  scroll: { maxHeight: 360 },
  block: { marginBottom: 14 },
  blockLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  summary: { fontSize: 13, color: '#d1d5db', lineHeight: 20, fontStyle: 'italic' },
  bullet: { fontSize: 12, color: colors.textSecondary, lineHeight: 18, marginBottom: 4 },
  closeBtn: {
    marginTop: 12,
    backgroundColor: colors.accentAmber,
    borderRadius: radii.badge,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeText: { fontSize: 15, fontWeight: '700', color: colors.background },
});
