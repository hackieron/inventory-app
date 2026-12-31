import { Stack } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';

import { useColors } from '@/hooks/use-palette';

export default function AppLayout() {
  const colors = useColors();
  const still = useReducedMotion();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: still ? 'none' : 'default' }}>
      <Stack.Screen name="tabs" />

      <Stack.Screen
        name="contacts/index"
        options={{
          presentation: 'modal',
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="items/create"
        options={{
          presentation: 'modal',
          headerShown: false,
        }}
      />
    </Stack>
  );
}
