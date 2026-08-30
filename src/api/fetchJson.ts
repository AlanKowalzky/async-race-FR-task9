import { BASE_URL } from '../utils/constants.js';

export class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'HttpError';
  }
}

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, options);

  if (!response.ok) {
    throw new HttpError(response.status, `HTTP ${response.status}: ${path}`);
  }

  const data = (await response.json()) satisfies T;
  return data;
}

export async function fetchJsonWithTotal<T>(
  path: string,
): Promise<{ data: T; total: number }> {
  const response = await fetch(`${BASE_URL}${path}`);

  if (!response.ok) {
    throw new HttpError(response.status, `HTTP ${response.status}: ${path}`);
  }

  const total = Number(response.headers.get('X-Total-Count') ?? '0');
  const data = (await response.json()) satisfies T;

  return { data, total };
}

export default fetchJson;
