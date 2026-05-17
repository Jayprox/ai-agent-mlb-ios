import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatLocalTime } from '@repo/utils.js';
import { PlaceholderTab } from '../game/PlaceholderTab';
import { IntelTab } from '../game/tabs/IntelTab';
import { ArsenalTab } from '../game/tabs/ArsenalTab';
import { LineupTab } from '../game/tabs/LineupTab';
import { OverviewTab } from '../game/tabs/OverviewTab';
import { PropsTab } from '../game/tabs/PropsTab';
import { Card, LeanBadge } from '../components/shared';
import { useGameDetail } from '../hooks/useGameDetail';
import { useSlateCore } from '../hooks/useSlateCore';
import type { SlateStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme';

const GAME_TABS = [
  'overview',
  'lineup',
  'arsenal',
  'intel',
  'props',
] as const;

type GameTab = (typeof GAME_TABS)[number];

export function GameScreen() {
  const route = useRoute<RouteProp<SlateStackParamList, 'Game'>>();
  const navigation = useNavigation();
  const { gamePk } = route.params;
  const [tab, setTab] = useState<GameTab>('overview');

  const slate = useSlateCore();
  const detail = useGameDetail(gamePk, slate.liveSlate, slate.liveOddsMap);

  useEffect(() => {
    if (!detail.game) return;
    const label = `${detail.game.away?.abbr} @ ${detail.game.home?.abbr}`;
    navigation.setOptions({ title: label });
  }, [detail.game, navigation]);

  if (!detail.game && detail.isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accentAmber} />
      </View>
    );
  }

  if (!detail.game) {
    return (
      <View style={styles.loading}>
        <Text style={styles.empty}>Game not found</Text>
      </View>
    );
  }

  const game = detail.game;
  const weather = game.weather ?? {};
  const odds = game.odds ?? {};

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.headerTeams}>
          <View style={styles.teamCol}>
            <Text style={styles.teamAbbr}>{game.away?.abbr}</Text>
            <Text style={styles.teamName}>{game.away?.name}</Text>
          </View>
          <Text style={styles.at}>@</Text>
          <View style={styles.teamCol}>
            <Text style={styles.teamAbbr}>{game.home?.abbr}</Text>
            <Text style={styles.teamName}>{game.home?.name}</Text>
          </View>
        </View>
        <Text style={styles.venue}>
          {formatLocalTime(game.gameTime) ?? game.time} · {game.stadium}
        </Text>
        <View style={styles.headerBadges}>
          <LeanBadge
            label={
              weather.roof
                ? 'DOME'
                : `${weather.temp ?? '—'}°${weather.hrFavorable ? ' HR' : ''}`
            }
            positive={weather.hrFavorable}
            small
          />
          {odds.total ? (
            <LeanBadge label={`O/U ${odds.total}`} small />
          ) : null}
        </View>
      </Card>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabScroll}
        contentContainerStyle={styles.tabRow}
      >
        {GAME_TABS.map((t) => (
          <Pressable
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {tab === 'overview' ? (
        <OverviewTab
          game={game}
          pitcherLogs={detail.pitcherLogs ?? {}}
        />
      ) : null}

      {tab === 'intel' ? (
        <IntelTab game={game} parkFactor={detail.parkFactor} />
      ) : null}

      {tab === 'lineup' ? (
        <LineupTab
          game={game}
          lineups={{
            away: game.lineups?.away,
            home: game.lineups?.home,
            confirmed: game.lineupMeta?.confirmed,
            source: game.lineupMeta?.source,
          }}
        />
      ) : null}

      {tab === 'arsenal' ? (
        <ArsenalTab
          game={game}
          lineups={{
            away: game.lineups?.away,
            home: game.lineups?.home,
            confirmed: game.lineupMeta?.confirmed,
          }}
        />
      ) : null}

      {tab === 'props' ? (
        <PropsTab
          game={game}
          playerProps={(game.playerProps as never) ?? null}
          isLoading={detail.isLoading}
        />
      ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.sectionGap, paddingBottom: 40 },
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { color: colors.textMuted },
  headerTeams: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  teamCol: { flex: 1, alignItems: 'center' },
  teamAbbr: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },
  teamName: { fontSize: 9, color: colors.textMuted, textAlign: 'center' },
  at: { fontSize: 12, color: colors.textMuted, paddingHorizontal: 8 },
  venue: { fontSize: 10, color: colors.textMuted, textAlign: 'center', marginBottom: 8 },
  headerBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  tabScroll: { maxHeight: 44, marginVertical: spacing.cardGap },
  tabRow: { gap: 6, paddingRight: spacing.sectionGap },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.accentGreen,
    borderColor: colors.accentGreen,
  },
  tabText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  tabTextActive: { color: '#000', fontWeight: '700' },
});
