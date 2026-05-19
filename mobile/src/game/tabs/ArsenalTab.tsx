import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Card, LeanBadge } from '../../components/shared';
import { useBatterSplits } from '../../hooks/useBatterSplits';
import { usePitcherArsenal, type ArsenalPitch } from '../../hooks/usePitcherArsenal';
import { normalizePitchMatchup } from '../../lib/arsenalMatchup';
import { colors, spacing } from '../../theme';

type Batter = {
  id?: string | number;
  name?: string;
  order?: number;
  hand?: string;
  vsPitches?: Record<string, unknown>;
};

type Pitcher = {
  id?: string | number;
  name?: string;
  hand?: string;
};

type Props = {
  game: {
    away: { abbr?: string };
    home: { abbr?: string };
    pitcher: Pitcher;
    awayPitcher: Pitcher;
  };
  lineups?: {
    away?: Batter[];
    home?: Batter[];
    confirmed?: boolean;
  } | null;
};

function PitchCard({
  pitch,
  rawVs,
}: {
  pitch: ArsenalPitch;
  rawVs: unknown;
}) {
  const vs = normalizePitchMatchup(pitch.abbr, rawVs as never);
  const heavy = pitch.pct >= 25;
  const edgeColor =
    vs?.good === true
      ? colors.accentGreen
      : vs?.good === false
        ? colors.accentRed
        : colors.accentAmber;

  const cur = parseFloat(pitch.velo ?? '');
  const prv = pitch.prevVelo != null ? parseFloat(String(pitch.prevVelo)) : NaN;
  const veloDelta =
    !Number.isNaN(cur) && !Number.isNaN(prv) && Math.abs(cur - prv) >= 0.4
      ? cur - prv
      : null;

  return (
    <Card style={heavy && vs ? { borderColor: `${edgeColor}44` } : undefined}>
      <View style={styles.pitchHeader}>
        <View style={styles.pitchTitleRow}>
          <View
            style={[
              styles.pitchBadge,
              { backgroundColor: `${pitch.color}22`, borderColor: `${pitch.color}55` },
            ]}
          >
            <Text style={[styles.pitchAbbr, { color: pitch.color }]}>{pitch.abbr}</Text>
          </View>
          <View style={styles.pitchMeta}>
            <Text style={styles.pitchType}>{pitch.type}</Text>
            <Text style={styles.pitchUsage}>
              {pitch.velo ? `${pitch.velo} mph · ` : ''}
              {pitch.pct}% usage
              {pitch.whiffPct != null ? ` · ${pitch.whiffPct}% whiff` : ''}
            </Text>
            {veloDelta != null ? (
              <Text
                style={[
                  styles.veloDelta,
                  {
                    color:
                      veloDelta > 0
                        ? colors.accentGreen
                        : Math.abs(veloDelta) >= 1.5
                          ? colors.accentRed
                          : colors.accentAmber,
                  },
                ]}
              >
                {veloDelta > 0 ? '▲' : '▼'} {veloDelta > 0 ? '+' : ''}
                {veloDelta.toFixed(1)} mph YoY
              </Text>
            ) : null}
          </View>
        </View>
        {vs ? (
          <LeanBadge
            label={
              vs.good === true
                ? 'HANDLES'
                : vs.good === false
                  ? 'WEAK SPOT'
                  : 'NEUTRAL'
            }
            positive={vs.good === true ? true : vs.good === false ? false : undefined}
            small
          />
        ) : null}
      </View>

      <View style={styles.usageBar}>
        <View
          style={[
            styles.usageFill,
            {
              width: `${Math.min(pitch.pct * 2, 100)}%`,
              backgroundColor: pitch.color,
            },
          ]}
        />
      </View>

      {vs ? (
        <>
          <View style={styles.matchupRow}>
            <View style={styles.matchupBox}>
              <Text style={[styles.matchupVal, { color: edgeColor }]}>{vs.avg}</Text>
              <Text style={styles.matchupLbl}>BATTER AVG</Text>
            </View>
            <View style={styles.matchupBox}>
              <Text
                style={[
                  styles.matchupVal,
                  {
                    color:
                      parseFloat(String(vs.whiff).replace('%', '')) >= 30
                        ? colors.accentRed
                        : colors.textPrimary,
                  },
                ]}
              >
                {vs.whiff ?? '—'}
              </Text>
              <Text style={styles.matchupLbl}>BATTER WHIFF</Text>
            </View>
          </View>
          <Text style={styles.matchupNote}>{vs.note}</Text>
          {heavy && vs.good === false ? (
            <View style={styles.riskBox}>
              <Text style={styles.riskText}>
                ⚠ Heavy usage ({pitch.pct}%) + weak spot = significant risk
              </Text>
            </View>
          ) : null}
          {heavy && vs.good === true ? (
            <View style={styles.edgeBox}>
              <Text style={styles.edgeText}>
                ✓ Heavy usage ({pitch.pct}%) + handles well = prop multiplier
              </Text>
            </View>
          ) : null}
        </>
      ) : (
        <Text style={styles.noMatchup}>
          Select a batter below to see matchup vs this pitch.
        </Text>
      )}
    </Card>
  );
}

export function ArsenalTab({ game, lineups }: Props) {
  const [side, setSide] = useState<'home' | 'away'>('home');
  const [batterIdx, setBatterIdx] = useState(0);

  const arsPitcher = side === 'home' ? game.pitcher : game.awayPitcher;
  const facingAbbr = side === 'home' ? game.away.abbr : game.home.abbr;
  const opposingLineup =
    side === 'home' ? lineups?.away ?? [] : lineups?.home ?? [];

  const arsenalQuery = usePitcherArsenal(arsPitcher?.id);
  const arsenal = arsenalQuery.data?.arsenal ?? [];
  const stats = arsenalQuery.data?.pitcherStats;

  const selectedBatter = opposingLineup[batterIdx] ?? opposingLineup[0];
  const splitsQuery = useBatterSplits(selectedBatter?.id);
  const liveSplits = splitsQuery.data?.splits;

  const vsPitches = useMemo(() => {
    if (liveSplits) return liveSplits;
    return selectedBatter?.vsPitches;
  }, [liveSplits, selectedBatter?.vsPitches]);

  // No pitcher assigned for this side yet
  if (!arsPitcher?.id) {
    return (
      <View>
        <View style={styles.toggle}>
          {(['away', 'home'] as const).map((s) => (
            <Pressable
              key={s}
              style={[styles.toggleBtn, side === s && styles.toggleActive]}
              onPress={() => { setSide(s); setBatterIdx(0); }}
            >
              <Text style={[styles.toggleText, side === s && styles.toggleTextActive]}>
                {s === 'home' ? game.home.abbr : game.away.abbr} SP
              </Text>
            </Pressable>
          ))}
        </View>
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No pitcher assigned</Text>
          <Text style={styles.emptyBody}>
            Probable pitcher for {facingAbbr === game.away.abbr ? game.home.abbr : game.away.abbr} hasn't been posted yet.
            Check back closer to game time.
          </Text>
        </Card>
      </View>
    );
  }

  return (
    <View>
      <View style={styles.toggle}>
        {(['away', 'home'] as const).map((s) => (
          <Pressable
            key={s}
            style={[styles.toggleBtn, side === s && styles.toggleActive]}
            onPress={() => {
              setSide(s);
              setBatterIdx(0);
            }}
          >
            <Text style={[styles.toggleText, side === s && styles.toggleTextActive]}>
              {s === 'home' ? game.home.abbr : game.away.abbr} SP
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.headerRow}>
        <Text style={styles.headerLabel}>
          {arsPitcher?.name ?? 'SP'} vs {facingAbbr} lineup
        </Text>
        {arsenalQuery.isSuccess && arsenal.length > 0 ? (
          <View style={styles.liveRow}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>SAVANT LIVE</Text>
          </View>
        ) : arsenalQuery.isLoading ? (
          <Text style={styles.fetching}>Fetching…</Text>
        ) : null}
      </View>

      {stats && (stats.swStrPct != null || stats.barrelPct != null) ? (
        <Card>
          <Text style={styles.statsLabel}>Pitcher profile</Text>
          <View style={styles.statsGrid}>
            {stats.swStrPct != null ? (
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{stats.swStrPct}%</Text>
                <Text style={styles.statLbl}>SwStr</Text>
              </View>
            ) : null}
            {stats.oSwingPct != null ? (
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{stats.oSwingPct}%</Text>
                <Text style={styles.statLbl}>Chase</Text>
              </View>
            ) : null}
            {stats.barrelPct != null ? (
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{stats.barrelPct}%</Text>
                <Text style={styles.statLbl}>Barrel</Text>
              </View>
            ) : null}
            {stats.xwOBAAllowed != null ? (
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{stats.xwOBAAllowed}</Text>
                <Text style={styles.statLbl}>xwOBA</Text>
              </View>
            ) : null}
          </View>
        </Card>
      ) : null}

      {opposingLineup.length > 0 ? (
        <>
          <Text style={styles.batterLabel}>Matchup batter</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.batterChips}
          >
            {opposingLineup.map((b, i) => (
              <Pressable
                key={`${b.id ?? b.name}-${i}`}
                style={[styles.batterChip, batterIdx === i && styles.batterChipActive]}
                onPress={() => setBatterIdx(i)}
              >
                <Text
                  style={[
                    styles.batterChipText,
                    batterIdx === i && styles.batterChipTextActive,
                  ]}
                >
                  {b.order ?? i + 1}. {b.name?.split(' ').slice(-1)[0] ?? b.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          {splitsQuery.isLoading ? (
            <Text style={styles.splitsLoading}>Loading batter splits…</Text>
          ) : null}
        </>
      ) : null}

      {arsenalQuery.isLoading ? (
        <Card style={styles.loadingCard}>
          <ActivityIndicator color={colors.accentGreen} />
          <Text style={styles.loadingTitle}>Fetching Arsenal…</Text>
          <Text style={styles.loadingBody}>
            Loading pitch mix from Baseball Savant. Requires backend to be running.
          </Text>
        </Card>
      ) : null}

      {arsenalQuery.isError ? (
        <Card>
          <Text style={styles.errorText}>
            Couldn't load pitch data from Baseball Savant. This can happen when
            Savant is slow or the pitcher has limited data this season.
          </Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => void arsenalQuery.refetch()}
          >
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </Card>
      ) : null}

      {arsenal.map((pitch) => (
        <PitchCard
          key={pitch.abbr}
          pitch={pitch}
          rawVs={vsPitches?.[pitch.abbr]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', gap: 6, marginBottom: spacing.cardGap },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: colors.accentGreen,
    borderColor: colors.accentGreen,
  },
  toggleText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  toggleTextActive: { color: '#000' },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  headerLabel: {
    flex: 1,
    fontSize: 10,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentGreen,
  },
  liveText: {
    fontSize: 9,
    color: colors.accentGreen,
    fontFamily: 'Courier New',
  },
  fetching: { fontSize: 9, color: colors.textMuted, fontFamily: 'Courier New' },
  statsLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statCell: {
    backgroundColor: '#1e2030',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 72,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    fontFamily: 'Courier New',
  },
  statLbl: { fontSize: 8, color: colors.textMuted, marginTop: 2 },
  batterLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  batterChips: { gap: 6, paddingBottom: 10 },
  batterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  batterChipActive: {
    backgroundColor: 'rgba(167,139,250,0.18)',
    borderColor: 'rgba(167,139,250,0.4)',
  },
  batterChipText: { fontSize: 10, color: colors.textSecondary, fontWeight: '600' },
  batterChipTextActive: { color: '#c4b5fd', fontWeight: '700' },
  splitsLoading: {
    fontSize: 9,
    color: colors.textMuted,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  loadingCard: { alignItems: 'center', paddingVertical: 24 },
  loadingTitle: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  loadingBody: {
    marginTop: 6,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 17,
  },
  errorText: { fontSize: 11, color: colors.accentRed, lineHeight: 17 },
  retryBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  retryText: { fontSize: 12, fontWeight: '700', color: colors.textSecondary },
  emptyCard: { alignItems: 'center', paddingVertical: 28 },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyBody: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  pitchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  pitchTitleRow: { flexDirection: 'row', gap: 8, flex: 1 },
  pitchBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pitchAbbr: { fontSize: 10, fontWeight: '700' },
  pitchMeta: { flex: 1 },
  pitchType: { fontSize: 12, fontWeight: '700', color: colors.textPrimary },
  pitchUsage: { fontSize: 9, color: colors.textMuted, marginTop: 2 },
  veloDelta: { fontSize: 8, fontWeight: '700', marginTop: 2 },
  usageBar: {
    backgroundColor: '#1e2030',
    borderRadius: 3,
    height: 5,
    marginBottom: 8,
    overflow: 'hidden',
  },
  usageFill: { height: '100%', borderRadius: 3, opacity: 0.85 },
  matchupRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  matchupBox: {
    flex: 1,
    backgroundColor: '#1e2030',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  matchupVal: { fontSize: 16, fontWeight: '800', fontFamily: 'Courier New' },
  matchupLbl: { fontSize: 8, color: colors.textMuted, marginTop: 2 },
  matchupNote: { fontSize: 11, color: colors.textSecondary, lineHeight: 16 },
  noMatchup: { fontSize: 10, color: colors.textMuted, fontStyle: 'italic' },
  riskBox: {
    marginTop: 8,
    backgroundColor: 'rgba(239,68,68,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    borderRadius: 8,
    padding: 8,
  },
  riskText: { fontSize: 10, color: '#fca5a5' },
  edgeBox: {
    marginTop: 8,
    backgroundColor: 'rgba(34,197,94,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.2)',
    borderRadius: 8,
    padding: 8,
  },
  edgeText: { fontSize: 10, color: colors.accentGreenLight },
});
