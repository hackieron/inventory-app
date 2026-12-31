import { useState } from 'react';

import { FieldFrame } from '@/components/ui/Field';
import { useAppearance, useColors } from '@/hooks/use-palette';
import { isoDay } from '@/utils/dates';
import type { DatePickerFieldProps } from './DatePickerField';

export default function DatePickerField({ value, onChange, label, minimumDate, maximumDate = new Date(), wrong }: DatePickerFieldProps) {
  const { scheme } = useAppearance();
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <FieldFrame label={label} optional wrong={wrong} focused={focused}>
      <input
        type="date"
        aria-label={label}
        min={minimumDate && isoDay(minimumDate)}
        max={maximumDate ? isoDay(maximumDate) : undefined}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ flex: 1, minWidth: 0, height: 48, padding: 0, border: 'none', outline: 'none', background: 'transparent', colorScheme: scheme, color: value ? colors.text : colors.placeholder, fontFamily: 'Sora_400Regular', fontSize: 15 }}
      />
    </FieldFrame>
  );
}
