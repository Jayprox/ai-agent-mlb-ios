import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  computeBatterBoard,
  computeGameBoard,
  computePitcherBoard,
} from '@repo/board/index.js';
import { summarizeOutcomes } from '@repo/utils.js';
import {
  BatterBoardCard,
  BoardGameGroup,
  GameBoardCard,
  PitcherBoardCard,
  TabHitBadge,
} from '../components/board';
import {
  type BoardTab,
  type GameSubTab,
  batterTabHitSummary,
  gameBoardOutcome,
  getBoardGamePhase,
  groupCandidatesByGame,
} from '../lib/boardHelpers';
import { buildSummaryRequest } from '../lib/summaryRequest';
import { useBoardData } from '../hooks/useBoardData';
import { useCardSummaries } from '../hooks/useCardSummaries';
import { colors, spacing } from '../theme';
import { WhyModal } from './WhyModal';

const BOARD_TABS: { key: BoardTab; label: string }[] = [
  { key: 'hr', label: 'HR' },
  { key: 'hits', label: 'Hits' },
  { key: 'k', label: 'K' },
  { key: 'outs', label: 'Outs' },
  { key: 'games', label: 'Games' },
];

const GAME_SUB_TABS: { key: GameSubTab; label: string }[] = [
  { key: 'nrfi', label: 'NRFI' },
  { key: 'total', label: 'O/U' },
  { key: 'spread', label: 'RL' },
  { key: 'ml', label: 'ML' },
  { key: 'f5ml', label: 'F5 ML' },
  { key: 'f5spread', label: 'F5 RL' },
];

const TAB_HINTS: Record<BoardTab, string> = {
  hr: 'Ranked by power · park · wind · matchup',
  hits: 'Ranked by avg · recent form · park · matchup',
  k: 'Ranked by K/9 · umpire · pitch mix · park',
  outs: 'Ranked by IP/gs · efficiency · park',
  games: 'Game-level NRFI · totals · spreads · ML',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Candidate = any;

export function BoardScreen() {
  const [boardTab, setBoardTab] = useState<BoardTab>('hr');
  const [gameSubTab, setGameSubTab] = useState<GameSubTab>('nrfi');
  const [why, setWhy] = useState<{
    c: Candidate;
    type: string;
    rank: number;
  } | null>(null);

  const board = useBoardData();
  const { hydrate, getSummary } = useCardSummaries();

  const isGameBoard = boardTab === 'games';

  const candidates = useMemo(() => {
    if (!board.activeSlate?.length) return [] as Candidate[];
    if (isGameBoard) {
      return computeGameBoard(
        gameSubTab,
        board.activeSlate,
        board.liveNrfiData,
        board.liveWeather,
        board.liveOddsMap,
        board.livePitcherStats,
        board.liveUmpires,
        board.lineups
      );
    }
    const map: Record<string, Candidate[]> = {
      hr: computeBatterBoard(
        'hr',
        board.activeSlate,
        board.lineups,
        board.liveWeather,
        board.livePlayerProps,
        board.liveHittingLog,
        board.liveStatSplits
      ),
      hits: computeBatterBoard(
        'hits',
        board.activeSlate,
        board.lineups,
        board.liveWeather,
        board.livePlayerProps,
        board.liveHittingLog,
        board.liveStatSplits
      ),
      k: computePitcherBoard(
        'k',
        board.activeSlate,
        board.livePitcherStats,
        board.liveGameLog,
        board.liveUmpires,
        board.livePlayerProps,
        board.liveTeamStats,
        board.pitcherArsenal
      ),
      outs: computePitcherBoard(
        'outs',
        board.activeSlate,
        board.livePitcherStats,
        board.liveGameLog,
        board.liveUmpires,
        board.livePlayerProps,
        board.liveTeamStats,
        board.pitcherArsenal
      ),
    };
    return map[boardTab] ?? [];
  }, [board, boardTab, gameSubTab, isGameBoard]);

  const displayCandidates = useMemo(
    () => candidates.slice(0, 20),
    [candidates]
  );

  const grouped = useMemo(
    () => groupCandidatesByGame(displayCandidates),
    [displayCandidates]
  );

  const tabHitSummary = useMemo(() => {
    if (isGameBoard) {
      const gameCandidates = computeGameBoard(
        gameSubTab,
        board.activeSlate,
        board.liveNrfiData,
        board.liveWeather,
        board.liveOddsMap,
        board.livePitcherStats,
        board.liveUmpires,
        board.lineups
      );
      return summarizeOutcomes(gameCandidates, (item: Candidate) =>
        gameBoardOutcome(gameSubTab, item, null)
      );
    }
    if (boardTab === 'hr' || boardTab === 'hits') {
      return batterTabHitSummary(
        boardTab,
        displayCandidates,
        board.liveSlate,
        board.liveBoardResults
      );
    }
    if (boardTab === 'k' || boardTab === 'outs') {
      return summarizeOutcomes(displayCandidates, (c: Candidate) => {
        const phase = getBoardGamePhase(c.gamePk, board.liveSlate);
        if (phase !== 'final') return null;
        const propLine = c.propLine?.line ?? c.suggestedLine;
        if (propLine == null) return null;
        const r = board.liveBoardResults[String(c.id)];
        if (!r || r.live) return null;
        const leanOver = (c.score ?? 0) >= 55;
        if (boardTab === 'k') {
          return leanOver ? (r.k ?? 0) > propLine : (r.k ?? 0) < propLine;
        }
        return leanOver ? (r.outs ?? 0) > propLine : (r.outs ?? 0) < propLine;
      });
    }
    return null;
  }, [board, boardTab, displayCandidates, gameSubTab, isGameBoard]);

  useEffect(() => {
    const requests = displayCandidates
      .slice(0, 40)
      .map((c) =>
        buildSummaryRequest(c, isGameBoard ? gameSubTab : boardTab)
      );
    if (requests.length) void hydrate(requests);
  }, [displayCandidates, boardTab, gameSubTab, isGameBoard, hydrate]);

  const renderCard = useCallback(
    (c: Candidate, rank: number) => {
      const phase = getBoardGamePhase(c.gamePk, board.liveSlate);
      const status =
        phase === 'live' ? 'LIVE' : phase === 'final' ? 'FINAL' : null;
      const summaryReq = buildSummaryRequest(
        c,
        isGameBoard ? gameSubTab : boardTab
      );
      const summaryText = getSummary(summaryReq);
      const onPress = () =>
        setWhy({
          c,
          type: isGameBoard ? gameSubTab : boardTab,
          rank,
        });

      if (isGameBoard) {
        const displayScore = Math.round(Math.abs((c.score ?? 50) - 50) * 2);
        const lc =
          c.lean === 'OVER' || c.lean === 'HOME' || c.lean === 'NRFI'
            ? colors.accentGreen
            : colors.accentRed;
        return (
          <GameBoardCard
            key={`${c.gamePk}-${gameSubTab}`}
            c={c}
            rank={rank}
            displayScore={displayScore}
            leanColor={lc}
            gameStatus={status}
            summaryText={summaryText}
            onPress={onPress}
          />
        );
      }

      if (boardTab === 'k' || boardTab === 'outs') {
        return (
          <PitcherBoardCard
            key={`${c.id}-${boardTab}`}
            c={c}
            rank={rank}
            boardTab={boardTab}
            boardGameStatus={status}
            todayResult={board.liveBoardResults[String(c.id)]}
            summaryText={summaryText}
            onPress={onPress}
          />
        );
      }

      return (
        <BatterBoardCard
          key={`${c.id}-${boardTab}`}
          c={c}
          rank={rank}
          boardTab={boardTab}
          boardGameStatus={status}
          todayResult={board.liveBoardResults[String(c.id)]}
          summaryText={summaryText}
          onPress={onPress}
        />
      );
    },
    [board, boardTab, gameSubTab, getSummary, isGameBoard]
  );

  const whySummary = why
    ? getSummary(buildSummaryRequest(why.c, why.type as BoardTab | GameSubTab))
    : null;

  return (
    <View style={styles.root}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabScroll}
        contentContainerStyle={styles.tabRow}
      >
        {BOARD_TABS.map(({ key, label }) => (
          <Pressable
            key={key}
            style={[styles.tab, boardTab === key && styles.tabActive]}
            onPress={() => setBoardTab(key)}
          >
            {tabHitSummary && boardTab === key && !isGameBoard ? (
              <TabHitBadge hits={tabHitSummary.hits} total={tabHitSummary.total} />
            ) : null}
            <Text style={[styles.tabText, boardTab === key && styles.tabTextActive]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {isGameBoard ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.subTabScroll}
          contentContainerStyle={styles.subTabRow}
        >
          {GAME_SUB_TABS.map(({ key, label }) => (
            <Pressable
              key={key}
              style={[styles.subTab, gameSubTab === key && styles.subTabActive]}
              onPress={() => setGameSubTab(key)}
            >
              <Text
                style={[
                  styles.subTabText,
                  gameSubTab === key && styles.subTabTextActive,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <Text style={styles.hint}>{TAB_HINTS[boardTab]}</Text>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={board.isLoading}
            onRefresh={() => void board.refetch()}
            tintColor={colors.accentAmber}
          />
        }
      >
        {board.isLoading && !displayCandidates.length ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.accentAmber} />
            <Text style={styles.loadingText}>Loading board data…</Text>
          </View>
        ) : null}

        {!board.isLoading && displayCandidates.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No picks yet</Text>
            <Text style={styles.emptyBody}>
              Lineups or stats may still be loading. Pull to refresh.
            </Text>
          </View>
        ) : null}

        {grouped.map((group) => {
          const phase = getBoardGamePhase(group.gamePk, board.liveSlate);
          let rank = 0;
          return (
            <BoardGameGroup
              key={String(group.gamePk)}
              gameLabel={group.gameLabel}
              gameTime={group.gameTime}
              phase={phase === 'upcoming' ? null : phase}
            >
              {group.candidates.map((c) => {
                rank += 1;
                const globalRank =
                  displayCandidates.findIndex(
                    (x) =>
                      String(x.id ?? x.gamePk) === String(c.id ?? c.gamePk)
                  ) + 1;
                return renderCard(c, globalRank > 0 ? globalRank : rank);
              })}
            </BoardGameGroup>
          );
        })}
      </ScrollView>

      <WhyModal
        visible={why != null}
        payload={
          why
            ? { ...why, summaryText: whySummary }
            : null
        }
        onClose={() => setWhy(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  tabScroll: { maxHeight: 48, flexGrow: 0 },
  tabRow: { paddingHorizontal: spacing.sectionGap, gap: 8, paddingVertical: 8 },
  tab: {
    position: 'relative',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.accentAmber,
    borderColor: colors.accentAmber,
  },
  tabText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  tabTextActive: { color: '#000' },
  subTabScroll: { maxHeight: 40, flexGrow: 0 },
  subTabRow: { paddingHorizontal: spacing.sectionGap, gap: 6, paddingBottom: 6 },
  subTab: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  subTabActive: {
    borderColor: colors.accentIndigo,
    backgroundColor: 'rgba(129,140,248,0.12)',
  },
  subTabText: { fontSize: 10, fontWeight: '700', color: colors.textMuted },
  subTabTextActive: { color: colors.accentIndigo },
  hint: {
    fontSize: 10,
    color: colors.textMuted,
    paddingHorizontal: spacing.sectionGap,
    paddingBottom: 6,
  },
  list: { flex: 1 },
  listContent: { paddingHorizontal: spacing.sectionGap, paddingBottom: 24 },
  loading: { paddingVertical: 48, alignItems: 'center', gap: 12 },
  loadingText: { color: colors.textSecondary, fontSize: 13 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
  emptyBody: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
});
