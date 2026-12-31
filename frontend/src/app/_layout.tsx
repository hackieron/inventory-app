import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast, { type ToastConfig } from 'react-native-toast-message';
import { Sora_400Regular } from '@expo-google-fonts/sora/400Regular';
import { Sora_500Medium } from '@expo-google-fonts/sora/500Medium';
import { Sora_600SemiBold } from '@expo-google-fonts/sora/600SemiBold';
import { Sora_700Bold } from '@expo-google-fonts/sora/700Bold';
import { Sora_800ExtraBold } from '@expo-google-fonts/sora/800ExtraBold';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { COLUMN_WIDTH, radius, spacing } from '@/constants/theme';
import { PaletteProvider, themed, useAppearance, useColors } from '@/hooks/use-palette';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

const toasts: ToastConfig = {
  success: ({ text1, text2 }) => <ToastCard title={text1} text={text2} />,
  error: ({ text1, text2 }) => <ToastCard title={text1} text={text2} wrong />,
};

export default function RootLayout() {
  return <PaletteProvider><App /></PaletteProvider>;
}

function App() {
  const { scheme } = useAppearance();
  const styles = useStyles();
  const [loaded, failed] = useFonts({ Sora_400Regular, Sora_500Medium, Sora_600SemiBold, Sora_700Bold, Sora_800ExtraBold });
  const ready = loaded || !!failed;
  const still = useReducedMotion();

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  return (
    <View style={styles.outside}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {ready && (
        <View style={styles.column}>
          <Stack screenOptions={{ headerShown: false, contentStyle: styles.screen, animation: still ? 'none' : 'default' }} />
          <ToastHost />
        </View>
      )}
    </View>
  );
}

function ToastHost() {
  const insets = useSafeAreaInsets();
  return <Toast config={toasts} position="top" topOffset={insets.top + spacing.sm} visibilityTime={3000} />;
}

function ToastCard({ title, text, wrong }: { title?: string; text?: string; wrong?: boolean }) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.toast} accessibilityRole="alert">
      <Icon name={wrong ? 'alert' : 'check'} color={wrong ? colors.danger : colors.accent} />
      <View style={styles.toastCopy}>
        <Text style={styles.toastTitle}>{title}</Text>
        {!!text && <Text style={styles.toastText}>{text}</Text>}
      </View>
    </View>
  );
}

const useStyles = themed((colors) => ({
  outside: { flex: 1, alignItems: 'center', backgroundColor: colors.outside },
  column: { flex: 1, width: '100%', maxWidth: COLUMN_WIDTH, overflow: 'hidden', backgroundColor: colors.bg },
  screen: { backgroundColor: colors.bg },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '90%', maxWidth: COLUMN_WIDTH - 40, padding: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface, boxShadow: '0px 10px 28px rgba(0,0,0,0.45)' },
  toastCopy: { flex: 1, gap: 2 },
  toastTitle: { fontSize: 15, fontWeight: '600' },
  toastText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
}));
