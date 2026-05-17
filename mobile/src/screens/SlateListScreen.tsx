import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SlateCard } from '../components/slate/SlateCard';
import { useSlateCore } from '../hooks/useSlateCore';
import type { SlateStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme';

export function SlateListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<SlateStackParamList>>();
  const { isLoading, slateGames, liveScores, injuredIds, refetch } = useSlateCore();

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void refetch()}
            tintColor={colors.accentAmber}
          />
        }
      >
        {isLoading && !slateGames.length ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={colors.accentAmber} />
            <Text style={styles.loadingText}>Loading schedule…</Text>
          </View>
        ) : null}

        {!isLoading && slateGames.length === 0 ? (
          <Text style={styles.empty}>No games on today's slate.</Text>
        ) : null}

        {slateGames.map((game) => (
          <SlateCard
            key={String(game.gamePk)}
            game={game}
            liveScore={liveScores[String(game.gamePk)]}
            injuredIds={injuredIds}
            onPress={() =>
              navigation.navigate('Game', { gamePk: String(game.gamePk) })
            }
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.sectionGap, paddingBottom: 32 },
  loading: { paddingVertical: 48, alignItems: 'center', gap: 12 },
  loadingText: { color: colors.textSecondary },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: 40 },
});
