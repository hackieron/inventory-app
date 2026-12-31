import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getIncomingBorrowingRequests } from '@/api/borrowings';
import { getIncomingFriendRequests } from '@/api/contacts';
import { Text } from '@/components/ui/Text';
import { themed, useColors } from '@/hooks/use-palette';
import { onRequestsChanged } from '@/utils/request-signal';

const isPending = (request: { status: string }) => String(request.status).toLowerCase() === 'pending';

/** The bar takes its own space at the foot of the screen, so it never covers what is above it. */
export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const colors = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [waiting, setWaiting] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [borrowing, friends] = await Promise.allSettled([getIncomingBorrowingRequests(), getIncomingFriendRequests()]);
      if (!active) return;
      setWaiting({
        borrowed: borrowing.status === 'fulfilled' ? borrowing.value.filter(isPending).length : 0,
        contacts: friends.status === 'fulfilled' ? friends.value.filter(isPending).length : 0,
      });
    };
    void load();
    const stop = onRequestsChanged(() => void load());
    return () => { active = false; stop(); };
  }, [state.index]);

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = options.title ?? route.name;
        const badge = waiting[route.name.split('/')[0]] ?? 0;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={badge ? `${label}, ${badge} waiting for your answer` : label}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
          >
            <View>
              {options.tabBarIcon?.({ focused, color: focused ? colors.accent : colors.textMuted, size: 23 })}
              {badge > 0 && (
                <View style={styles.badge}><Text style={styles.badgeText}>{Math.min(badge, 99)}</Text></View>
              )}
            </View>
            <Text style={[styles.label, focused && styles.labelOn]} numberOfLines={1}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themed((colors) => ({
  bar: { flexDirection: 'row', paddingTop: 8, paddingHorizontal: 12, backgroundColor: colors.bar, borderTopWidth: 1, borderTopColor: colors.border },
  tab: { flex: 1, height: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  pressed: { opacity: 0.7 },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '500' },
  labelOn: { color: colors.accent, fontWeight: '700' },
  badge: { position: 'absolute', top: -6, right: -12, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.loan },
  badgeText: { color: colors.onLoan, fontSize: 11, lineHeight: 14, fontWeight: '700' },
}));
