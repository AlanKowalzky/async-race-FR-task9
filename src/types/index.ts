export interface Car {
  id: number;
  name: string;
  color: string;
}

export interface CarInput {
  name: string;
  color: string;
}

export interface Winner {
  id: number;
  wins: number;
  time: number;
}

export interface WinnerInput {
  id: number;
  wins: number;
  time: number;
}

export interface EngineStatus {
  velocity: number;
  distance: number;
}

export interface DriveResult {
  success: boolean;
}

export type SortField = 'wins' | 'time';
export type SortOrder = 'ASC' | 'DESC';
export type ViewName = 'garage' | 'winners';

export interface PaginatedResult<T> {
  items: T[];
  total: number;
}
