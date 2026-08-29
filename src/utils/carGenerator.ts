import { CAR_BRANDS, CAR_MODELS, GENERATE_COUNT } from './constants.js';
import type { CarInput } from '../types/index.js';

function randomItem<T>(array: T[]): T {
  const index = Math.floor(Math.random() * array.length);
  const item = array[index];
  if (item === undefined) throw new Error('Empty array');
  return item;
}

function randomColor(): string {
  const hex = Math.floor(Math.random() * 0xFF_FF_FF)
    .toString(16)
    .padStart(6, '0');
  return `#${hex}`;
}

export function generateRandomCars(count = GENERATE_COUNT): CarInput[] {
  return Array.from({ length: count }, () => ({
    name: `${randomItem(CAR_BRANDS)} ${randomItem(CAR_MODELS)}`,
    color: randomColor(),
  }));
}
