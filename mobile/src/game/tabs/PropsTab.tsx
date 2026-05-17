import { StyleSheet, Text, View } from 'react-native';
import { Card, LeanBadge } from '../../components/shared';
import { colors, spacing } from '../../theme';

type PropLine = {
  player?: string;
  market?: string;
  marketLabel?: string;
  books?: Record<string, { line?: number; overOdds?: number; underOdds?: number }>;
  line?: number;
  overOdds?: number;
};

type Props = {
  game: {
    away: { abbr?: string };
    home: { abbr?: string };
    pitcher?: { name?: string };
    awayPitcher?: { name?: string };
  };
  playerProps: PropLine[] | null;
  isLoading?: boolean;
};

const PITCHER_MARKETS = new Set([
  'pitcher_strikeouts',
  'pitcher_outs',
  'pitcher_hits_allowed',
  'pitcher_walks',
]);

function propLabel(p: PropLine): string {
  const name = p.player ?? '—';
  const market = p.marketLabel ?? p.market ?? 'Prop';
  const line = p.books?.DK?.line ?? p.line;
  return `${name} — ${market}${line != null ? ` ${line}` : ''}`;
}

export function PropsTab({ game, playerProps, isLoading }: Props) {
  const props = playerProps ?? [];
  const starterNames = [
    game.pitcher?.name?.toLowerCase(),
    game.awayPitcher?.name?.toLowerCase(),
  ].filter(Boolean) as string[];

  const pitcherProps = props.filter((p) => {
    if (PITCHER_MARKETS.has(p.market ?? '')) return true;
    const playerLower = (p.player ?? '').toLowerCase();
    return starterNames.some(
      (n) => playerLower.includes(n.split(' ').slice(-1)[0]) || n.includes(playerLower)
    );
  });

  const batterProps = props.filter((p) => !pitcherProps.includes(p));

  const renderGroup = (title: string, items: PropLine[]) => {
    if (!items.length) return null;
    return (
      <View style={styles.group}>
        <Text style={styles.groupLabel}>{title}</Text>
        {items.slice(0, 20).map((p, i) => {
          const dk = p.books?.DK;
          const line = dk?.line ?? p.line;
          const over = dk?.overOdds ?? p.overOdds;
          return (
            <Card key={`${p.player}-${p.market}-${i}`}>
              <View style={styles.row}>
                <Text style={styles.propName} numberOfLines={2}>
                  {propLabel(p)}
                </Text>
                {line != null ? (
                  <LeanBadge label={`O ${line}`} positive small />
                ) : null}
              </View>
              {over != null ? (
                <Text style={styles.odds}>
                  DK over {over > 0 ? '+' : ''}
                  {over}
                </Text>
              ) : null}
            </Card>
          );
        })}
      </View>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <Text style={styles.pending}>Loading prop lines…</Text>
      </Card>
    );
  }

  if (!props.length) {
    return (
      <Card>
        <Text style={styles.pending}>
          No sportsbook props posted yet for this game.
        </Text>
      </Card>
    );
  }

  return (
    <View>
      <Text style={styles.header}>Prop lines · DK preferred</Text>
      {renderGroup('Pitcher props', pitcherProps)}
      {renderGroup('Batter props', batterProps)}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  group: { marginBottom: spacing.sectionGap },
  groupLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.accentIndigo,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  propName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 17,
  },
  odds: {
    marginTop: 6,
    fontSize: 10,
    color: colors.textMuted,
    fontFamily: 'Courier New',
  },
  pending: { fontSize: 11, color: colors.textMuted, lineHeight: 17 },
});
