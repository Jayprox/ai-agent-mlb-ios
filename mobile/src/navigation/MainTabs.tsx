import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, Text } from 'react-native';
import { BoardScreen } from '../screens/BoardScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ModelScreen } from '../screens/ModelScreen';
import { PredictScreen } from '../screens/PredictScreen';
import { SlateStack } from './SlateStack';
import { useAuthStore } from '../stores/authStore';
import { colors } from '../theme';
import type { MainTabParamList, RootStackParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function SignInHeaderButton() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const authenticated = useAuthStore((s) => s.status) === 'authenticated';

  if (authenticated) return null;

  return (
    <Pressable
      onPress={() => navigation.navigate('Login')}
      style={{ marginRight: 12 }}
    >
      <Text style={{ color: colors.accentPurple, fontWeight: '700', fontSize: 14 }}>
        Sign in
      </Text>
    </Pressable>
  );
}

const tabBarStyle = {
  backgroundColor: colors.surface,
  borderTopColor: colors.border,
  borderTopWidth: 1,
};

const tabBarActiveTintColor = colors.accentAmber;
const tabBarInactiveTintColor = colors.textMuted;

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle,
        tabBarActiveTintColor,
        tabBarInactiveTintColor,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Slate"
        component={SlateStack}
        options={{ headerShown: false }}
      />
      <Tab.Screen name="Board" component={BoardScreen} />
      <Tab.Screen
        name="Model"
        component={ModelScreen}
        options={{
          title: 'Daily Card',
          headerRight: () => <SignInHeaderButton />,
        }}
      />
      <Tab.Screen
        name="Predict"
        component={PredictScreen}
        options={{ headerRight: () => <SignInHeaderButton /> }}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{ headerRight: () => <SignInHeaderButton /> }}
      />
    </Tab.Navigator>
  );
}
