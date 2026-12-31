import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Link, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { themed } from '@/hooks/use-palette';

type Props = { picture: ReactNode; title: string; children: ReactNode; question: string; link: string; href: Href };

/** What signing in and registering share: a picture, the app's name, a form and the way to the other page. */
export default function AuthPage({ picture, title, children, question, link, href }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + spacing.lg }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {picture}
        <View style={styles.body}>
          <View>
            <Text style={styles.brand}>Patago</Text>
            <Text style={styles.title} accessibilityRole="header">{title}</Text>
          </View>
          {children}
          <View style={styles.foot}>
            <Text style={styles.question}>{question}</Text>
            <Link href={href} replace style={styles.link}>{link}</Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = themed((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1 },
  body: { gap: 18, paddingHorizontal: spacing.screen, paddingTop: 8 },
  brand: { color: colors.accent, fontSize: 17, fontWeight: '700' },
  title: { fontSize: 28, lineHeight: 38, fontWeight: '800', letterSpacing: -0.6, marginTop: 2 },
  foot: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6 },
  question: { color: colors.textMuted, fontSize: 14 },
  link: { color: colors.accent, fontFamily: 'Sora_600SemiBold', fontSize: 14, paddingVertical: 13, paddingHorizontal: 4 },
}));
