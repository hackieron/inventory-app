import { dayOf, daysBetween, pickedDay, shortDate } from './dates';
import type { Borrowing, Item } from '@/types/item';

/** Where a loan stands today. `day` of `total` is null when no return date was agreed. */
export function loanState(loan: Borrowing) {
  const today = new Date();
  const start = dayOf(loan.borrowed_at) ?? today;
  const due = pickedDay(loan.expected_return_at);
  const day = Math.max(0, daysBetween(start, today));
  const total = due ? Math.max(1, daysBetween(start, due)) : null;
  const late = due ? Math.max(0, daysBetween(due, today)) : 0;
  return { start, due, day, total, late };
}

export function firstName(name?: string | null) {
  return name?.trim().split(/\s+/)[0] || 'Someone';
}

export function count(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

/** The line under an item's name. */
export function itemStatus(item: Item): { text: string; tone: 'quiet' | 'accent' | 'late' } {
  const loan = item.current_borrowing;
  if (item.status !== 'borrowed') return { text: item.is_borrowable ? 'Stored, friends can borrow' : 'Stored, private', tone: 'quiet' };
  if (!loan) return { text: 'Lent out', tone: 'accent' };
  const { due, late } = loanState(loan);
  const who = loan.contact ? `With ${loan.contact.name}` : 'Lent out';
  if (!due) return { text: who, tone: 'accent' };
  return late ? { text: `${who}, was due ${shortDate(due)}`, tone: 'late' } : { text: `${who}, back ${shortDate(due)}`, tone: 'accent' };
}
