import api from './axios';
import type { BorrowingRequest, MyBorrowing } from '@/types/borrowing';

export const requestBorrowing = async (
  itemId: number,
  data: Pick<BorrowingRequest, 'expected_return_at' | 'notes'>
) => {
  const response = await api.post(
    `/items/${itemId}/borrowing-request`,
    data
  );

  return response.data as { message: string; data: BorrowingRequest };
};

export async function getMyBorrowingRequests(): Promise<BorrowingRequest[]> {
  const response = await api.get('/borrowing-requests/my');
  return response.data.data;
}

export async function getIncomingBorrowingRequests(): Promise<BorrowingRequest[]> {
  const response = await api.get('/borrowing-requests/incoming');
  return response.data.data;
}

async function updateRequest(id: number, action: 'approve' | 'reject' | 'cancel') {
  const response = await api.post(`/borrowing-requests/${id}/${action}`);
  return response.data as { message: string; data?: BorrowingRequest };
}

export const approveBorrowingRequest = (id: number) => updateRequest(id, 'approve');
export const rejectBorrowingRequest = (id: number) => updateRequest(id, 'reject');
export const cancelBorrowingRequest = (id: number) => updateRequest(id, 'cancel');

/** Things the signed-in person has borrowed, now and before. */
export async function getMyBorrowings(): Promise<MyBorrowing[]> {
  const response = await api.get('/borrowings');
  return response.data.data;
}

/** The owner has the item back. */
export async function returnBorrowing(id: number): Promise<{ message: string }> {
  const response = await api.post(`/borrowings/${id}/return`);
  return response.data;
}
