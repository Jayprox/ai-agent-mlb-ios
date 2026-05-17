import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Card } from '../components/shared';
import { ModelPickRow } from '../components/model/ModelPickRow';
import { useDailyCard } from '../hooks/useDailyCard';
import { useModelPicks } from '../hooks/useModelPicks';
import {
  parseBulletLines,
  parseDailyCardSections,
  parseOfficialPicks,
  parsePropBlocks,
} from '../lib/dailyCardParser';
import { colors, spacing } from '../theme';

function PickTier({
  label,
  color,
  picks,
}: {
  label: string;
  color: string;
  picks: ReturnType<typeof useModelPicks>['high'];
}) {
  if (!picks.length) return null;
  return (
    <View style={styles.tier}>
      <Text style={[styles.tierLabel, { color }]}>{label}</Text>
      {picks.map((p, i) => (
        <ModelPickRow key={`${p.fullName}-${i}`} pick={p} rank={i + 1} />
      ))}
    </View>
  );
}

export function ModelScreen() {
  const daily = useDailyCard();
  const model = useModelPicks();

  const refreshing = daily.isFetching || model.isLoading;
  const onRefresh = () => {
    void daily.refetch();
    void model.refetch();
  };

  const cardText = daily.data?.card ?? '';
  const sections = cardText ? parseDailyCardSections(cardText) : null;
  const officialPicks = sections ? parseOfficialPicks(sections.official) : [];
  const isAllPass =
    sections?.official.toUpperCase().includes('PASS') && officialPicks.length === 0;
  const isPending = daily.data?.status === 'pending' || daily.data?.status === 202;
  const isCapped = daily.data?.status === 429;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accentAmber} />
      }
    >
      <Text style={styles.screenTitle}>Daily Card</Text>
      <Text style={styles.subtitle}>
        Full-slate AI analysis · cached 45 min
      </Text>

      {daily.isLoading && !daily.data ? (
        <Card>
          <ActivityIndicator color={colors.accentIndigo} />
          <Text style={styles.loadingText}>Generating daily card…</Text>
        </Card>
      ) : null}

      {isPending ? (
        <Card>
          <Text style={styles.pendingTitle}>Card generating</Text>
          <Text style={styles.pendingBody}>
            Check back in a minute — the slate analysis is still running.
          </Text>
        </Card>
      ) : null}

      {isCapped ? (
        <Card>
          <Text style={styles.errorText}>
            Daily generation cap reached. Cached card may still be available on refresh.
          </Text>
        </Card>
      ) : null}

      {daily.isError ? (
        <Card>
          <Text style={styles.errorText}>
            {daily.error instanceof Error ? daily.error.message : 'Failed to load daily card'}
          </Text>
          <Pressable style={styles.retryBtn} onPress={() => void daily.refetch()}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </Card>
      ) : null}

      {sections && cardText && !isPending ? (
        <>
          {daily.data?.generatedAt ? (
            <Text style={styles.meta}>
              Generated{' '}
              {new Date(daily.data.generatedAt).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })}
              {daily.data.gamesAnalyzed != null
                ? ` · ${daily.data.gamesAnalyzed} games`
                : ''}
            </Text>
          ) : null}

          <Card style={styles.officialCard}>
            <Text style={styles.officialLabel}>✓ OFFICIAL CARD</Text>
            {isAllPass ? (
              <Text style={styles.passText}>
                PASS — no plays meet the standard today.
              </Text>
            ) : officialPicks.length > 0 ? (
              officialPicks.map((pick, i) => (
                <View key={i} style={styles.officialRow}>
                  <Text style={styles.officialNum}>{i + 1}</Text>
                  <Text style={styles.officialPick}>{pick}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.rawBlock}>{sections.official || '—'}</Text>
            )}
          </Card>

          {sections.bestBets ? (
            <Card style={styles.bestBetsCard}>
              <Text style={styles.bestBetsLabel}>★ BEST BETS SUMMARY</Text>
              {parseBulletLines(sections.bestBets).map((line, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Text style={styles.bulletNum}>{i + 1}.</Text>
                  <Text style={styles.bulletText}>{line}</Text>
                </View>
              ))}
            </Card>
          ) : null}

          {parsePropBlocks(sections.breakdown).length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>◈ PICK BREAKDOWN</Text>
              {parsePropBlocks(sections.breakdown).map((block, i) => (
                <Card key={i}>
                  <Text style={styles.propBlock}>{block}</Text>
                </Card>
              ))}
            </View>
          ) : null}

          {sections.passes ? (
            <Card>
              <Text style={styles.passesLabel}>✕ PASSES</Text>
              <Text style={styles.rawBlock}>{sections.passes}</Text>
            </Card>
          ) : null}
        </>
      ) : null}

      <View style={styles.divider} />

      <View style={styles.modelHeader}>
        <Text style={styles.screenTitle}>Model Picks</Text>
        <Text style={styles.pickCount}>{model.picks.length} K picks</Text>
      </View>

      {model.isLoading && !model.picks.length ? (
        <Card>
          <ActivityIndicator color={colors.accentAmber} />
        </Card>
      ) : null}

      {model.picks.length > 0 ? (
        <Card style={styles.modelCard}>
          <PickTier label="HIGH CONFIDENCE" color={colors.accentGreen} picks={model.high} />
          <PickTier label="MEDIUM CONFIDENCE" color={colors.accentAmber} picks={model.medium} />
          <PickTier label="SPECULATIVE" color="#94a3b8" picks={model.spec} />
        </Card>
      ) : (
        !model.isLoading && (
          <Card>
            <Text style={styles.empty}>
              Model scoring needs probable pitchers — check back closer to first pitch.
            </Text>
          </Card>
        )
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.sectionGap, paddingBottom: 40 },
  screenTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    fontFamily: 'Courier New',
    marginBottom: 4,
  },
  subtitle: { fontSize: 10, color: colors.textMuted, marginBottom: spacing.sectionGap },
  loadingText: {
    marginTop: 10,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
  },
  meta: {
    fontSize: 9,
    color: colors.textMuted,
    fontFamily: 'Courier New',
    marginBottom: 10,
  },
  officialCard: {
    borderColor: 'rgba(34,197,94,0.3)',
    backgroundColor: 'rgba(34,197,94,0.06)',
  },
  officialLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.accentGreen,
    letterSpacing: 1,
    marginBottom: 10,
  },
  officialRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34,197,94,0.1)',
  },
  officialNum: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.accentGreen,
    width: 16,
  },
  officialPick: { flex: 1, fontSize: 11, color: colors.textPrimary, lineHeight: 18 },
  passText: { fontSize: 12, color: colors.textMuted, fontStyle: 'italic' },
  rawBlock: { fontSize: 11, color: colors.textPrimary, lineHeight: 18 },
  bestBetsCard: {
    borderColor: 'rgba(251,191,36,0.2)',
    backgroundColor: 'rgba(251,191,36,0.05)',
  },
  bestBetsLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.accentAmber,
    letterSpacing: 1,
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  bulletNum: { fontSize: 10, fontWeight: '700', color: colors.accentAmber, width: 16 },
  bulletText: { flex: 1, fontSize: 11, color: '#d1d5db', lineHeight: 18 },
  section: { marginBottom: spacing.cardGap },
  sectionLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.accentIndigo,
    letterSpacing: 1,
    marginBottom: 8,
  },
  propBlock: {
    fontSize: 10,
    color: colors.textSecondary,
    lineHeight: 17,
    fontFamily: 'Courier New',
  },
  passesLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.accentRed,
    letterSpacing: 1,
    marginBottom: 8,
  },
  pendingTitle: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  pendingBody: { fontSize: 11, color: colors.textMuted, lineHeight: 17 },
  errorText: { fontSize: 11, color: colors.accentRed },
  retryBtn: { marginTop: 12, alignSelf: 'flex-start' },
  retryText: { color: colors.accentPurple, fontWeight: '700', fontSize: 12 },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sectionGap,
  },
  modelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  pickCount: { fontSize: 9, color: colors.textMuted, fontFamily: 'Courier New' },
  modelCard: {
    borderColor: 'rgba(251,191,36,0.32)',
    backgroundColor: 'rgba(251,191,36,0.04)',
  },
  tier: { marginBottom: 4 },
  tierLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
    marginTop: 8,
  },
  empty: { fontSize: 11, color: colors.textMuted, textAlign: 'center', paddingVertical: 16 },
});
