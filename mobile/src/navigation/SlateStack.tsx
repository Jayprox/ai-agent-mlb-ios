import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GameScreen } from '../screens/GameScreen';
import { SlateListScreen } from '../screens/SlateListScreen';
import { colors } from '../theme';
import type { SlateStackParamList } from './types';

const Stack = createNativeStackNavigator<SlateStackParamList>();

export function SlateStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="SlateList"
        component={SlateListScreen}
        options={{ title: "Today's Slate" }}
      />
      <Stack.Screen
        name="Game"
        component={GameScreen}
        options={{ title: 'Game' }}
      />
    </Stack.Navigator>
  );
}
