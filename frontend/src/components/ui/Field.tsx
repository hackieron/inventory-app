import { forwardRef, useState, type ReactNode } from 'react';
import { Pressable, View, type TextInputProps } from 'react-native';

import { radius } from '@/constants/theme';
import { themed, useColors } from '@/hooks/use-palette';
import { Icon, type IconName } from './Icon';
import { Text, TextInput, type TextInputRef } from './Text';

type FrameProps = { label: string; optional?: boolean; error?: string; wrong?: boolean; hint?: string; focused?: boolean; tall?: boolean; children: ReactNode };

/** The label, frame, hint and error every kind of field shares. */
export function FieldFrame({ label, optional, error, wrong, hint, focused, tall, children }: FrameProps) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {optional && <Text style={styles.optional}>, optional</Text>}
      </Text>
      <View style={[styles.frame, tall && styles.tall, focused && styles.focused, (wrong || !!error) && styles.wrong]}>{children}</View>
      {!!(error || hint) && (
        <Text style={error ? styles.error : styles.hint} accessibilityRole={error ? 'alert' : undefined}>{error || hint}</Text>
      )}
    </View>
  );
}

type Props = TextInputProps & { label: string; optional?: boolean; error?: string; /** Marked wrong, with the words elsewhere. */ wrong?: boolean; hint?: string; secret?: boolean };

export const Field = forwardRef<TextInputRef, Props>(function Field({ label, optional, error, wrong, hint, secret, multiline, style, ...props }, ref) {
  const colors = useColors();
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);

  return (
    <FieldFrame label={label} optional={optional} error={error} wrong={wrong} hint={hint} focused={focused} tall={multiline}>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        multiline={multiline}
        secureTextEntry={secret && !shown}
        {...props}
        onFocus={(event) => { setFocused(true); props.onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); props.onBlur?.(event); }}
        style={[styles.input, multiline && styles.multiline, style]}
      />
      {secret && (
        <Pressable
          onPress={() => setShown((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={shown ? 'Hide password' : 'Show password'}
          style={styles.eye}
        >
          <Icon name={shown ? 'eyeOff' : 'eye'} size={20} color={colors.textMuted} />
        </Pressable>
      )}
    </FieldFrame>
  );
});

type SearchProps = { value: string; onChange: (value: string) => void; placeholder: string; autoFocus?: boolean };

export function SearchField({ value, onChange, placeholder, autoFocus }: SearchProps) {
  const colors = useColors();
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.frame, focused && styles.focused]}>
      <Icon name="search" size={20} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { paddingLeft: 10 }]}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel="Clear search" style={styles.eye}>
          <Icon name="close" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

/** A form's own error, above its button. */
export function FormError({ children, icon = 'alert' }: { children: ReactNode; icon?: IconName }) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.formError} accessibilityRole="alert">
      <Icon name={icon} size={20} color={colors.danger} />
      <Text style={styles.formErrorText}>{children}</Text>
    </View>
  );
}

const useStyles = themed((colors) => ({
  field: { gap: 8 },
  label: { fontSize: 14, fontWeight: '600' },
  optional: { color: colors.textMuted, fontWeight: '400' },
  frame: { flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  tall: { alignItems: 'flex-start' },
  focused: { borderColor: colors.accent },
  wrong: { borderColor: colors.danger },
  input: { flex: 1, minWidth: 0, minHeight: 48, fontSize: 15 },
  multiline: { minHeight: 92, paddingTop: 14, paddingBottom: 14, textAlignVertical: 'top' },
  eye: { width: 44, height: 44, marginRight: -12, alignItems: 'center', justifyContent: 'center' },
  hint: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  error: { color: colors.danger, fontSize: 13, lineHeight: 18 },
  formError: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radius.md, backgroundColor: colors.dangerBg },
  formErrorText: { flex: 1, color: colors.danger, fontSize: 14, lineHeight: 20 },
}));
