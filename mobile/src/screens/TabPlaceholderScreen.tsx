import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Card } from '../components/shared';
import { useAuthStore } from '../stores/authStore';
import { colors, spacing } from '../theme';
import type { RootStackParamList } from '../navigation/types';

type Props = {
  title: string;
  description: string;
  requiresAuth?: boolean;
};

export function TabPlaceholderScreen({
  title,
  description,
  requiresAuth = false,
}: Props) {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const authenticated = status === 'authenticated';

  return (
    <View style={styles.root}>
      <Card>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{description}</Text>
        {requiresAuth && !authenticated ? (
          <Pressable
            style={styles.link}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.linkText}>Sign in to unlock</Text>
          </Pressable>
        ) : null}
        {authenticated && user ? (
          <Text style={styles.meta}>Signed in as {user.username}</Text>
        ) : null}
      </Card>
      {authenticated ? (
        <Pressable style={styles.logout} onPress={() => void logout()}>
          <Text style={styles.logoutText}>Sign out</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.sectionGap,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  body: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  meta: {
    marginTop: 12,
    fontSize: 12,
    color: colors.textMuted,
  },
  link: {
    marginTop: 16,
  },
  linkText: {
    color: colors.accentPurple,
    fontWeight: '700',
    fontSize: 14,
  },
  logout: {
    marginTop: 20,
    alignSelf: 'center',
  },
  logoutText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
