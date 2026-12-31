import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import Toast from 'react-native-toast-message';

import { getProfile, logout, updateAvatar, updatePassword, updateProfile, type ProfileData } from '@/api/auth';
import { Avatar } from '@/components/ui/Avatar';
import { Button, IconButton } from '@/components/ui/Button';
import { Field, FormError } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { Notice, ScreenHeader, SectionHeader, Segmented, Skeleton } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { radius, spacing } from '@/constants/theme';
import { themed, useColors, useAppearance, type Appearance } from '@/hooks/use-palette';
import { removeToken } from '@/utils/auth';

const APPEARANCES: { value: Appearance; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const NO_PASSWORDS = { current: '', next: '', again: '' };

const messageOf = (error: any, fallback: string) =>
  (Object.values(error?.response?.data?.errors ?? {}).flat()[0] as string | undefined) ?? error?.response?.data?.message ?? fallback;

export default function ProfileScreen() {
  const { appearance, setAppearance } = useAppearance();
  const colors = useColors();
  const styles = useStyles();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwords, setPasswords] = useState(NO_PASSWORDS);
  const [saving, setSaving] = useState<'photo' | 'details' | 'password' | 'out' | null>(null);
  const [error, setError] = useState<{ where: 'photo' | 'details' | 'password'; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setProfile(await getProfile());
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const signOut = async () => {
    setSaving('out');
    // Signing out here must work even when the server cannot be told.
    try { await logout(); } catch { /* the token is dropped below */ }
    await removeToken();
    router.replace('/auth');
  };

  if (!profile) {
    return (
      <View style={styles.screen}>
        <ScreenHeader title="Profile" />
        {failed ? (
          <>
            <Notice object="key" title="Your profile did not load" text="Check your connection, then try again." action="Try again" onAction={() => void load()} />
            <View style={styles.side}><Button label="Sign out" kind="quiet" busy={saving === 'out'} onPress={signOut} /></View>
          </>
        ) : <View style={styles.side}><Skeleton rows={4} /></View>}
      </View>
    );
  }

  const { user, stats } = profile;
  const keep = (next: ProfileData['user']) => setProfile((previous) => previous && { ...previous, user: next });

  const toggleEditing = () => {
    setName(user.name);
    setEmail(user.email);
    setError(null);
    setEditing((value) => !value);
  };

  const pickPhoto = async () => {
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
      if (result.canceled) return;
      setSaving('photo');
      keep(await updateAvatar(result.assets[0].uri));
    } catch (problem) {
      setError({ where: 'photo', text: messageOf(problem, 'The photo was not saved. Try again.') });
    }
    setSaving(null);
  };

  const saveDetails = async () => {
    if (!name.trim() || !email.trim()) return setError({ where: 'details', text: 'Fill in your name and email.' });
    setSaving('details');
    setError(null);
    try {
      keep(await updateProfile({ name: name.trim(), email: email.trim() }));
      setEditing(false);
      Toast.show({ type: 'success', text1: 'Changes saved' });
    } catch (problem) {
      setError({ where: 'details', text: messageOf(problem, 'This was not saved. Check your connection, then try again.') });
    }
    setSaving(null);
  };

  const savePassword = async () => {
    if (passwords.next.length < 8) return setError({ where: 'password', text: 'The new password needs at least 8 characters.' });
    if (passwords.next !== passwords.again) return setError({ where: 'password', text: 'The two new passwords are not the same.' });
    setSaving('password');
    setError(null);
    try {
      await updatePassword({ current_password: passwords.current, password: passwords.next, password_confirmation: passwords.again });
      setPasswords(NO_PASSWORDS);
      setPasswordOpen(false);
      Toast.show({ type: 'success', text1: 'Password changed' });
    } catch (problem) {
      setError({ where: 'password', text: messageOf(problem, 'This was not saved. Check your connection, then try again.') });
    }
    setSaving(null);
  };

  const errorAt = (where: 'photo' | 'details' | 'password') => error?.where === where && <FormError>{error.text}</FormError>;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title="Profile">
        <IconButton icon={editing ? 'close' : 'pencil'} label={editing ? 'Stop editing' : 'Edit name and email'} onPress={toggleEditing} />
      </ScreenHeader>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={colors.accent} colors={[colors.accent]} progressBackgroundColor={colors.surface} />}
      >
        {failed && <Text style={styles.stale}>Could not refresh. This is what loaded last.</Text>}
        <View style={styles.person}>
          <Pressable onPress={pickPhoto} disabled={!!saving} accessibilityRole="button" accessibilityLabel="Change profile photo" style={({ pressed }) => (pressed || saving === 'photo') && styles.dim}>
            <Avatar name={user.name} path={user.avatar ? `/profile/avatar?v=${user.id}-${encodeURIComponent(user.avatar)}` : null} size={88} />
            <View style={styles.badge}><Icon name="camera" size={17} color={colors.onPrimary} /></View>
          </Pressable>
          <View style={styles.copy}>
            <Text style={styles.name} numberOfLines={2}>{user.name}</Text>
            <Text style={styles.email} numberOfLines={1}>{user.email}</Text>
          </View>
        </View>
        {errorAt('photo')}

        {editing && (
          <View style={styles.form}>
            <Field label="Name" value={name} onChangeText={setName} autoCapitalize="words" autoComplete="name" />
            <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
            {errorAt('details')}
            <Button label="Save changes" small busy={saving === 'details'} onPress={saveDetails} />
          </View>
        )}

        <View style={styles.stats}>
          {([['Items', stats.items_count], ['Lent out', stats.borrowed_items_count], ['Friends', stats.contacts_count]] as const).map(([label, value], index) => (
            <View key={label} style={[styles.stat, index > 0 && styles.statNext]} accessible accessibilityLabel={`${label}: ${value}`}>
              <Text style={styles.statValue}>{value}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <View>
          <SectionHeader title="Appearance" />
          <Segmented options={APPEARANCES} value={appearance} onChange={setAppearance} />
        </View>

        <View>
          <SectionHeader title="Account" />
          <Pressable
            onPress={() => { setPasswordOpen((value) => !value); setPasswords(NO_PASSWORDS); setError(null); }}
            accessibilityRole="button"
            accessibilityState={{ expanded: passwordOpen }}
            style={({ pressed }) => [styles.line, pressed && styles.dim]}
          >
            <Text style={styles.lineText}>Change password</Text>
            <Icon name={passwordOpen ? 'up' : 'down'} size={20} color={colors.textMuted} />
          </Pressable>
          {passwordOpen && (
            <View style={[styles.form, styles.passwords]}>
              <Field label="Current password" secret value={passwords.current} onChangeText={(current) => setPasswords((all) => ({ ...all, current }))} autoCapitalize="none" autoComplete="current-password" />
              <Field label="New password" secret hint="At least 8 characters" value={passwords.next} onChangeText={(next) => setPasswords((all) => ({ ...all, next }))} autoCapitalize="none" autoComplete="new-password" />
              <Field label="New password again" secret value={passwords.again} onChangeText={(again) => setPasswords((all) => ({ ...all, again }))} autoCapitalize="none" autoComplete="new-password" />
              {errorAt('password')}
              <Button label="Change password" small busy={saving === 'password'} onPress={savePassword} />
            </View>
          )}
        </View>

        <Button label="Sign out" kind="quiet" busy={saving === 'out'} onPress={signOut} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = themed((colors) => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  side: { paddingHorizontal: spacing.screen },
  content: { gap: 22, paddingHorizontal: spacing.screen, paddingTop: 4, paddingBottom: spacing.lg },
  person: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  dim: { opacity: 0.7 },
  badge: { position: 'absolute', right: -6, bottom: -6, width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderWidth: 3, borderColor: colors.bg },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  name: { fontSize: 20, lineHeight: 27, fontWeight: '700' },
  email: { color: colors.textMuted, fontSize: 14 },
  form: { gap: 16, padding: 16, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  passwords: { marginTop: 10 },
  stats: { flexDirection: 'row', paddingVertical: 16, borderRadius: radius.lg, backgroundColor: colors.surface },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statNext: { borderLeftWidth: 1, borderLeftColor: colors.border },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { color: colors.textMuted, fontSize: 13 },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 54, paddingHorizontal: 16, borderRadius: 16, backgroundColor: colors.surface },
  lineText: { fontSize: 15, fontWeight: '600' },
  stale: { color: colors.danger, fontSize: 14 },
}));
