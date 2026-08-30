import fetchJson, { fetchJsonWithTotal, HttpError } from './fetchJson.js';
import type {
  PaginatedResult,
  SortField,
  SortOrder,
  Winner,
  WinnerInput,
} from '../types/index.js';

export async function getWinners(
  page: number,
  limit: number,
  sort: SortField,
  order: SortOrder,
): Promise<PaginatedResult<Winner>> {
  const query = `_page=${page}&_limit=${limit}&_sort=${sort}&_order=${order}`;
  const { data, total } = await fetchJsonWithTotal<Winner[]>(`/winners?${query}`);
  return { items: data, total };
}

export async function getWinner(id: number): Promise<Winner> {
  return fetchJson<Winner>(`/winners/${id}`);
}

export async function createWinner(input: WinnerInput): Promise<Winner> {
  return fetchJson<Winner>('/winners', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export async function updateWinner(
  id: number,
  input: Omit<WinnerInput, 'id'>,
): Promise<Winner> {
  return fetchJson<Winner>(`/winners/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export async function deleteWinner(id: number): Promise<void> {
  await fetchJson<unknown>(`/winners/${id}`, { method: 'DELETE' });
}

export async function saveWinner(id: number, time: number): Promise<void> {
  try {
    const winner = await getWinner(id);
    await updateWinner(id, {
      wins: winner.wins + 1,
      time: Math.min(winner.time, time),
    });
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) {
      await createWinner({ id, wins: 1, time });
      return;
    }
    throw error;
  }
}
