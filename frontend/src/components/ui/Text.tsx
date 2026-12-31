import { createContext, forwardRef, useContext } from 'react';
import {
  StyleSheet,
  Text as NativeText,
  TextInput as NativeTextInput,
  type TextInputProps,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { themed, useAppearance, useColors } from '@/hooks/use-palette';

/** Each weight of Sora is its own font file, so a weight becomes a family name here. */
function family(weight: TextStyle['fontWeight']) {
  switch (String(weight ?? '400')) {
    case '500':
      return 'Sora_500Medium';
    case '600':
      return 'Sora_600SemiBold';
    case '700':
    case 'bold':
      return 'Sora_700Bold';
    case '800':
    case '900':
      return 'Sora_800ExtraBold';
    default:
      return 'Sora_400Regular';
  }
}

const Nested = createContext(false);

/** The app's only text. A piece inside another text keeps its parent's look unless it sets its own. */
export function Text({ style, ...props }: TextProps) {
  const styles = useStyles();
  const nested = useContext(Nested);
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  const own = nested && !fontWeight ? null : { fontFamily: family(fontWeight) };

  return (
    <Nested.Provider value>
      <NativeText {...props} style={[!nested && styles.base, own, rest]} />
    </Nested.Provider>
  );
}

/** What a ref to a TextInput holds. */
export type TextInputRef = NativeTextInput;

export const TextInput = forwardRef<NativeTextInput, TextInputProps>(function TextInput({ style, ...props }, ref) {
  const { scheme } = useAppearance();
  const colors = useColors();
  const styles = useStyles();
  const { fontWeight, ...rest } = StyleSheet.flatten(style) ?? {};
  return (
    <NativeTextInput
      ref={ref}
      placeholderTextColor={colors.placeholder}
      selectionColor={colors.accent}
      keyboardAppearance={scheme}
      {...props}
      style={[styles.base, { fontFamily: family(fontWeight) }, rest]}
    />
  );
});

const useStyles = themed((colors) => ({
  base: { color: colors.text, fontSize: 15 },
}));
