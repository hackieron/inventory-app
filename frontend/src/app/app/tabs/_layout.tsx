import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';

import CustomTabBar from '@/components/layout/CustomTabBar';
import { Icon, type IconName } from '@/components/ui/Icon';
import { useColors } from '@/hooks/use-palette';

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
    <Icon name={icon} size={size} color={color} width={focused ? 2.1 : 1.7} />
  ),
});

/** The route names are older than the labels and stay, so links keep working. */
export default function TabsLayout() {
  const colors = useColors();
  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
      <Tabs.Screen name="items" options={tab('Items', 'box')} />
      <Tabs.Screen name="borrowed" options={tab('Borrowing', 'swap')} />
      <Tabs.Screen name="contacts" options={tab('People', 'people')} />
      <Tabs.Screen name="profile" options={tab('Profile', 'person')} />
    </Tabs>
  );
}
