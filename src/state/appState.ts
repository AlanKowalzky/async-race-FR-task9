import type { SortField, SortOrder, ViewName } from '../types/index.js';

export type RaceStatus = 'idle' | 'racing' | 'finished';

interface AppState {
  currentView: ViewName;
  garagePage: number;
  garageTotal: number;
  winnersPage: number;
  winnersTotal: number;
  winnersSortField: SortField;
  winnersSortOrder: SortOrder;
  createName: string;
  createColor: string;
  updateId: number | null;
  updateName: string;
  updateColor: string;
  raceStatus: RaceStatus;
}

type Listener = () => void;

const state: AppState = {
  currentView: 'garage',
  garagePage: 1,
  garageTotal: 0,
  winnersPage: 1,
  winnersTotal: 0,
  winnersSortField: 'wins',
  winnersSortOrder: 'DESC',
  createName: '',
  createColor: '#000000',
  updateId: null,
  updateName: '',
  updateColor: '#000000',
  raceStatus: 'idle',
};

const listeners = new Set<Listener>();

export function getState(): Readonly<AppState> {
  return state;
}

export function setState(partial: Partial<AppState>): void {
  Object.assign(state, partial);
  for (const listener of listeners) {
    listener();
  }
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
