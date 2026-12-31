import { useState } from 'react';
import { Platform, Pressable } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { Button } from '@/components/ui/Button';
import { FieldFrame } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { themed, useAppearance, useColors } from '@/hooks/use-palette';
import { isoDay, pickedDay, shortDate } from '@/utils/dates';

export interface DatePickerFieldProps {
  value: string;
  onChange: (date: string) => void;
  label: string;
  emptyLabel: string;
  minimumDate?: Date;
  /** Today unless given; null for no limit. */
  maximumDate?: Date | null;
  wrong?: boolean;
}

export default function DatePickerField({ value, onChange, label, emptyLabel, minimumDate, maximumDate = new Date(), wrong }: DatePickerFieldProps) {
  const { scheme } = useAppearance();
  const colors = useColors();
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const day = pickedDay(value);

  return (
    <>
      <FieldFrame label={label} optional wrong={wrong} focused={open}>
        <Pressable style={styles.value} onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${label}, ${day ? shortDate(day, true) : emptyLabel}`}>
          <Icon name="calendar" size={20} color={colors.textMuted} />
          <Text style={[styles.text, !day && styles.empty]}>{day ? shortDate(day, true) : emptyLabel}</Text>
        </Pressable>
        {!!value && (
          <Pressable onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel={`Clear ${label.toLowerCase()}`} style={styles.clear}>
            <Icon name="close" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </FieldFrame>
      {open && (
        <DateTimePicker
          value={day ?? minimumDate ?? new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          themeVariant={scheme}
          minimumDate={minimumDate}
          maximumDate={maximumDate ?? undefined}
          onValueChange={(_event: unknown, date?: Date) => {
            if (date) onChange(isoDay(date));
            if (Platform.OS === 'android') setOpen(false);
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
      {open && Platform.OS === 'ios' && <Button label="Done" kind="quiet" small onPress={() => setOpen(false)} />}
    </>
  );
}

const useStyles = themed((colors) => ({
  value: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  text: { flex: 1, fontSize: 15 },
  empty: { color: colors.placeholder },
  clear: { width: 44, height: 44, marginRight: -12, alignItems: 'center', justifyContent: 'center' },
}));
