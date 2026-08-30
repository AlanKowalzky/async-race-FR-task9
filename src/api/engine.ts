import { BASE_URL } from '../utils/constants.js';
import { HttpError } from './fetchJson.js';
import type { DriveResult, EngineStatus } from '../types/index.js';

type EngineAction = 'started' | 'stopped' | 'drive';

async function engineRequest(
  id: number,
  status: EngineAction,
): Promise<EngineStatus> {
  const response = await fetch(
    `${BASE_URL}/engine?id=${id}&status=${status}`,
    { method: 'PATCH' },
  );

  if (!response.ok) {
    throw new HttpError(response.status, `Engine ${status} failed for car ${id}`);
  }

  const payload = (await response.json()) satisfies EngineStatus;
  return payload;
}

export async function startEngine(id: number): Promise<EngineStatus> {
  return engineRequest(id, 'started');
}

export async function stopEngine(id: number): Promise<EngineStatus> {
  return engineRequest(id, 'stopped');
}

export async function driveCar(id: number): Promise<DriveResult> {
  const response = await fetch(
    `${BASE_URL}/engine?id=${id}&status=drive`,
    { method: 'PATCH' },
  );

  if (response.status === 500) {
    return { success: false };
  }

  if (!response.ok) {
    throw new HttpError(response.status, `Drive failed for car ${id}`);
  }

  return { success: true };
}
