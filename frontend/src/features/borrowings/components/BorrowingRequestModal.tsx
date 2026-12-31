import { useState } from 'react';
import { View } from 'react-native';

import { requestBorrowing } from '@/api/borrowings';
import ItemThumb from '@/components/items/ItemThumb';
import { Button } from '@/components/ui/Button';
import { Field, FormError } from '@/components/ui/Field';
import Sheet from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { themed } from '@/hooks/use-palette';
import DatePickerField from '@/features/items/components/DatePickerField';
import type { BorrowingRequest } from '@/types/borrowing';
import type { Item } from '@/types/item';
import { isoDay, pickedDay, shortDate } from '@/utils/dates';
import { placeName } from '@/utils/places';

type Props = {
  /** A friend's item to ask for. */
  item: Item | null;
  /** Or a request already sent, to look at or take back. */
  sent?: BorrowingRequest | null;
  onClose: () => void;
  onSent: (item: Item) => void;
  onCancel: (request: BorrowingRequest) => Promise<void>;
};

export default function BorrowingRequestModal({ item, sent, onClose, onSent, onCancel }: Props) {
  return (
    <Sheet open={!!item || !!sent} title={sent ? 'You asked for this' : 'Ask to borrow'} onClose={onClose}>
      {item && <AskForm key={item.id} item={item} onSent={onSent} />}
      {!item && sent && <SentRequest key={sent.id} request={sent} onCancel={onCancel} />}
    </Sheet>
  );
}

function Subject({ item }: { item: BorrowingRequest['item'] }) {
  const styles = useStyles();
  return (
    <View style={styles.subject}>
      <ItemThumb item={item} size={96} />
      <View style={styles.copy}>
        <Text style={styles.name} numberOfLines={2}>{item?.name ?? 'Removed item'}</Text>
        <Text style={styles.line}>{item?.user?.name ?? 'A friend'}</Text>
        {!!item?.location && <Text style={styles.line} numberOfLines={1}>{item.location.name ?? 'Pinned place'}</Text>}
      </View>
    </View>
  );
}

function AskForm({ item, onSent }: { item: Item; onSent: (item: Item) => void }) {
  const styles = useStyles();
  const [returnDate, setReturnDate] = useState('');
  const [notes, setNotes] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const send = async () => {
    if (returnDate && returnDate < isoDay(new Date())) {
      setError('Pick today or a later day.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await requestBorrowing(item.id, { expected_return_at: returnDate ? `${returnDate}T23:59:59` : null, notes: notes.trim() || null });
      onSent(item);
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message ?? 'This was not sent. Check your connection, then try again.');
      setSending(false);
    }
  };

  return (
    <>
      <Subject item={{ ...item, location: item.location && { name: placeName(item.location) } }} />
      {!!item.description && <Text style={styles.text}>{item.description}</Text>}
      <DatePickerField label="Back by" emptyLabel="Pick a date" value={returnDate} onChange={setReturnDate} minimumDate={new Date()} maximumDate={null} />
      <Field label="Message" optional multiline placeholder="What you need it for" value={notes} onChangeText={setNotes} maxLength={500} hint={notes.length > 400 ? `${500 - notes.length} letters left` : undefined} />
      {!!error && <FormError>{error}</FormError>}
      <Button label="Send request" onPress={send} busy={sending} />
    </>
  );
}

function SentRequest({ request, onCancel }: { request: BorrowingRequest; onCancel: (request: BorrowingRequest) => Promise<void> }) {
  const styles = useStyles();
  const [busy, setBusy] = useState(false);
  const until = pickedDay(request.expected_return_at);
  return (
    <>
      <Subject item={request.item} />
      <Text style={styles.text}>{until ? `You would bring it back by ${shortDate(until)}.` : 'You gave no return date.'} {request.item?.user?.name ?? 'The owner'} has not answered yet.</Text>
      {!!request.notes && <Text style={styles.quote}>“{request.notes}”</Text>}
      <Button label="Cancel request" kind="quiet" busy={busy} onPress={async () => { setBusy(true); await onCancel(request); setBusy(false); }} />
    </>
  );
}

const useStyles = themed((colors) => ({
  subject: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  name: { fontSize: 17, lineHeight: 23, fontWeight: '600' },
  line: { color: colors.textMuted, fontSize: 14 },
  text: { color: colors.textMuted, fontSize: 15, lineHeight: 22 },
  quote: { fontSize: 15, lineHeight: 22 },
}));
