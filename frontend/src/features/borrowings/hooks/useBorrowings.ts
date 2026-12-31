import { useCallback, useState } from 'react';

import {
  approveBorrowingRequest,
  cancelBorrowingRequest,
  getIncomingBorrowingRequests,
  getMyBorrowingRequests,
  getMyBorrowings,
  rejectBorrowingRequest,
} from '@/api/borrowings';
import { discoverItems, getItems } from '@/api/items';
import type { BorrowingRequest, MyBorrowing } from '@/types/borrowing';
import type { Item } from '@/types/item';
import { requestsChanged } from '@/utils/request-signal';

const ACTIONS = { approve: approveBorrowingRequest, reject: rejectBorrowingRequest, cancel: cancelBorrowingRequest };

interface Data {
  /** Friends' things that can be asked for. */
  shared: Item[];
  /** My things that are out. */
  lent: Item[];
  /** Friends' things that are with me. */
  borrowed: MyBorrowing[];
  mine: BorrowingRequest[];
  incoming: BorrowingRequest[];
}

/** Everything the borrowing page shows, loaded together. */
export function useBorrowings() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [shared, items, borrowings, mine, incoming] = await Promise.all([
        discoverItems() as Promise<Item[]>, getItems(), getMyBorrowings(), getMyBorrowingRequests(), getIncomingBorrowingRequests(),
      ]);
      setData({ shared, lent: items.filter((item) => item.status === 'borrowed' && item.current_borrowing), borrowed: borrowings.filter((loan) => !loan.returned_at), mine, incoming });
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const refresh = useCallback(() => { setRefreshing(true); return load(); }, [load]);

  const act = useCallback(async (action: keyof typeof ACTIONS, id: number) => {
    try {
      await ACTIONS[action](id);
    } finally {
      // Also after a refusal: the request may have been answered elsewhere.
      requestsChanged();
      await load();
    }
  }, [load]);

  return { data, failed, refreshing, load, refresh, act };
}
