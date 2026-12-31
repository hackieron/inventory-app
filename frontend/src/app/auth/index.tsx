import { useRef, useState } from 'react';
import { router } from 'expo-router';

import { login } from '@/api/auth';
import AuthPage from '@/components/auth/AuthPage';
import { Room } from '@/components/items/Room';
import { Button } from '@/components/ui/Button';
import { Field, FormError } from '@/components/ui/Field';
import { useColumnWidth } from '@/components/ui/Screen';
import type { TextInputRef } from '@/components/ui/Text';
import type { Item } from '@/types/item';
import { saveToken } from '@/utils/auth';
import type { Place } from '@/utils/places';

type FieldErrors = { email?: string; password?: string };

/** A few things standing in the room behind the door. */
const SAMPLE: Place[] = [['Mixer', 'Books', 'Tent'], ['Laptop', 'Camera'], ['Drill', 'Toolbox']].map((names, place) => ({
  key: `sample-${place}`,
  name: '',
  location: null,
  items: names.map((name, index) => ({ id: place * 10 + index, name, status: 'stored' }) as Item),
}));

export default function LoginScreen() {
  const width = useColumnWidth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const passwordRef = useRef<TextInputRef>(null);

  function validate() {
    const next: FieldErrors = {};
    if (!email.trim()) next.email = 'Enter your email.';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'That email does not look right.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleLogin() {
    setFormError(null);
    if (!validate()) return;
    try {
      setLoading(true);
      const response = await login({ email: email.trim(), password });
      await saveToken(response.token);
      router.replace('/app/tabs/items');
    } catch (error: any) {
      setFormError(error.response?.status === 422
        ? 'That email and password do not match.'
        : error.response?.data?.message ?? 'Could not reach Patago. Check your connection, then try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPage picture={<Room places={SAMPLE} width={width} />} title="Sign in" question="New here?" link="Create an account" href="/auth/register">
      {!!formError && <FormError>{formError}</FormError>}
      <Field
        label="Email"
        value={email}
        onChangeText={(value) => { setEmail(value); setErrors((all) => ({ ...all, email: undefined })); }}
        error={errors.email}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        editable={!loading}
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <Field
        ref={passwordRef}
        label="Password"
        secret
        value={password}
        onChangeText={(value) => { setPassword(value); setErrors((all) => ({ ...all, password: undefined })); }}
        error={errors.password}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        textContentType="password"
        editable={!loading}
        returnKeyType="done"
        onSubmitEditing={handleLogin}
      />
      <Button label="Sign in" onPress={handleLogin} busy={loading} />
    </AuthPage>
  );
}
