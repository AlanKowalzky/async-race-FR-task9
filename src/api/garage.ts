import fetchJson, { fetchJsonWithTotal } from './fetchJson.js';
import type { Car, CarInput, PaginatedResult } from '../types/index.js';

export async function getCars(
  page: number,
  limit: number,
): Promise<PaginatedResult<Car>> {
  const { data, total } = await fetchJsonWithTotal<Car[]>(
    `/garage?_page=${page}&_limit=${limit}`,
  );
  return { items: data, total };
}

export async function getCar(id: number): Promise<Car> {
  return fetchJson<Car>(`/garage/${id}`);
}

export async function createCar(input: CarInput): Promise<Car> {
  return fetchJson<Car>('/garage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export async function updateCar(id: number, input: CarInput): Promise<Car> {
  return fetchJson<Car>(`/garage/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
}

export async function deleteCar(id: number): Promise<void> {
  await fetchJson<unknown>(`/garage/${id}`, { method: 'DELETE' });
}
