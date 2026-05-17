import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { EdgeCard } from '../components/predict/EdgeCard';
import { Card } from '../components/shared';
import { usePredictPlays } from '../hooks/usePredictPlays';
import { useAuthStore } from '../stores/authStore';
import type { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme';

export function PredictScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const authenticated = status === 'authenticated';

  const predict = usePredictPlays();

  if (!authenticated) {
    return (
      <View style={styles.root}>
        <Card>
          <Text style={styles.title}>⚡ Predict</Text>
          <Text style={styles.body}>
            Edge plays where model probability exceeds book implied odds (≥8pt
            edge). Sign in with scout access to view.
          </Text>
          <Pressable
            style={styles.link}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.linkText}>Sign in</Text>
          </Pressable>
        </Card>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={predict.isLoading}
          onRefresh={() => void predict.refetch()}
          tintColor={colors.accentAmber}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>⚡ Predict</Text>
        <Text style={styles.subtitle}>
          Edge plays — model vs book implied · sorted by edge
        </Text>
        {user ? (
          <Text style={styles.userMeta}>Signed in as {user.username}</Text>
        ) : null}
      </View>

      {predict.isLoading && !predict.edgePlays.length ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.accentAmber} />
          <Text style={styles.loadingText}>Loading edge plays…</Text>
        </View>
      ) : null}

      {!predict.isLoading && predict.edgePlays.length === 0 ? (
        <Card>
          <Text style={styles.empty}>
            No edge plays yet. Plays appear when model probability is ≥8pts
            above the book&apos;s implied probability.
          </Text>
        </Card>
      ) : null}

      {predict.upcoming.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Upcoming · {predict.upcoming.length} play
            {predict.upcoming.length !== 1 ? 's' : ''}
          </Text>
          {predict.upcoming.map((c) => (
            <EdgeCard key={c.id} play={c} />
          ))}
        </View>
      ) : null}

      {predict.locked.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Locked · in play / final
          </Text>
          {predict.locked.map((c) => (
            <EdgeCard key={c.id} play={c} />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.sectionGap, paddingBottom: 40 },
  header: { marginBottom: spacing.sectionGap },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
    fontFamily: 'Courier New',
  },
  subtitle: { fontSize: 10, color: colors.textMuted, marginTop: 4 },
  userMeta: { fontSize: 9, color: colors.textMuted, marginTop: 6 },
  loading: { alignItems: 'center', paddingVertical: 48 },
  loadingText: { marginTop: 12, fontSize: 11, color: colors.textMuted },
  section: { marginBottom: spacing.sectionGap },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    fontFamily: 'Courier New',
  },
  empty: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    paddingVertical: 16,
  },
  body: { fontSize: 13, color: colors.textSecondary, lineHeight: 20 },
  link: { marginTop: 16 },
  linkText: { color: colors.accentPurple, fontWeight: '700', fontSize: 14 },
});
