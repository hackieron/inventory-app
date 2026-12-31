import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { router } from 'expo-router';

import { register } from '@/api/auth';
import AuthPage from '@/components/auth/AuthPage';
import { Button } from '@/components/ui/Button';
import { Field, FormError } from '@/components/ui/Field';
import { Rise } from '@/components/ui/Screen';
import { OBJECTS } from '@/constants/objects';
import { saveToken } from '@/utils/auth';

type Values = { name: string; email: string; password: string; again: string };
type FieldErrors = Partial<Values>;

export default function RegisterScreen() {
  const [values, setValues] = useState<Values>({ name: '', email: '', password: '', again: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const set = (key: keyof Values) => (value: string) => {
    setValues((all) => ({ ...all, [key]: value }));
    setErrors((all) => ({ ...all, [key]: undefined }));
  };

  function validate() {
    const next: FieldErrors = {};
    if (!values.name.trim()) next.name = 'Enter your name.';
    if (!values.email.trim()) next.email = 'Enter your email.';
    else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = 'That email does not look right.';
    if (values.password.length < 8) next.password = 'Use at least 8 characters.';
    if (values.again !== values.password) next.again = 'The two passwords are not the same.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleRegister() {
    setFormError(null);
    if (!validate()) return;
    try {
      setLoading(true);
      const response = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        password_confirmation: values.again,
      });
      await saveToken(response.token);
      router.replace('/app/tabs/items');
    } catch (error: any) {
      const given = error.response?.data?.errors;
      if (given?.name || given?.email || given?.password) setErrors({ name: given.name?.[0], email: given.email?.[0], password: given.password?.[0] });
      else setFormError(error.response?.data?.message ?? 'Could not reach Patago. Check your connection, then try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthPage
      picture={<Rise style={styles.picture}><Image source={OBJECTS.box.still} style={styles.box} accessible={false} /></Rise>}
      title="Create an account"
      question="Already have one?"
      link="Sign in"
      href="/auth"
    >
      {!!formError && <FormError>{formError}</FormError>}
      <Field label="Name" value={values.name} onChangeText={set('name')} error={errors.name} autoCapitalize="words" autoComplete="name" textContentType="name" editable={!loading} returnKeyType="next" />
      <Field label="Email" value={values.email} onChangeText={set('email')} error={errors.email} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" editable={!loading} returnKeyType="next" />
      <Field label="Password" secret value={values.password} onChangeText={set('password')} error={errors.password} hint="At least 8 characters" autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" editable={!loading} returnKeyType="next" />
      <Field label="Password again" secret value={values.again} onChangeText={set('again')} error={errors.again} autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" editable={!loading} returnKeyType="done" onSubmitEditing={handleRegister} />
      <Button label="Create account" onPress={handleRegister} busy={loading} />
    </AuthPage>
  );
}

const styles = StyleSheet.create({
  picture: { alignItems: 'center' },
  box: { width: 150, height: 150 },
});
