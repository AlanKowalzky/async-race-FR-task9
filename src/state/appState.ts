import type { SortField, SortOrder, ViewName } from '../types/index.js';

interface AppState {
  currentView: ViewName;
  garagePage: number;
  winnersPage: number;
  winnersSortField: SortField;
  winnersSortOrder: SortOrder;
  createName: string;
  createColor: string;
  updateId: number | null;
  updateName: string;
  updateColor: string;
}

const state: AppState = {
  currentView: 'garage',
  garagePage: 1,
  winnersPage: 1,
  winnersSortField: 'wins',
  winnersSortOrder: 'DESC',
  createName: '',
  createColor: '#000000',
  updateId: null,
  updateName: '',
  updateColor: '#000000',
};

export function getState(): Readonly<AppState> {
  return state;
}

export function setState(partial: Partial<AppState>): void {
  Object.assign(state, partial);
}
