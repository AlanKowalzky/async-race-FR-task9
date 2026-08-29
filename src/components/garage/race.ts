import { startCarAnimation, driveCarAnimation, stopCarAnimation } from './carAnimation.js';
import { saveWinner } from '../../api/winners.js';
import { showModal } from '../shared/Modal.js';
import type { Car } from '../../types/index.js';

interface RaceResult {
  id: number;
  time: number;
}

function getRaceButtons(): {
  startBtn: HTMLButtonElement | null;
  resetBtn: HTMLButtonElement | null;
} {
  return {
    startBtn: document.querySelector<HTMLButtonElement>('#btn-start-race'),
    resetBtn: document.querySelector<HTMLButtonElement>('#btn-reset-race'),
  };
}

function setCarButtonsState(item: HTMLElement, driving: boolean): void {
  const startBtn = item.querySelector<HTMLButtonElement>('.btn--start');
  const stopBtn = item.querySelector<HTMLButtonElement>('.btn--stop');
  if (startBtn !== null) startBtn.disabled = driving;
  if (stopBtn !== null) stopBtn.disabled = !driving;
}

async function raceSingleCar(
  car: Car,
  carEl: HTMLElement,
  item: HTMLElement,
): Promise<RaceResult | null> {
  setCarButtonsState(item, true);
  const startTime = performance.now();
  await startCarAnimation(car.id, carEl);
  const success = await driveCarAnimation(car.id, carEl);
  if (!success) return null;
  const elapsed = (performance.now() - startTime) / 1000;
  return { id: car.id, time: Math.round(elapsed * 100) / 100 };
}

export async function startRace(cars: Car[], container: HTMLElement): Promise<void> {
  const { startBtn, resetBtn } = getRaceButtons();
  if (startBtn !== null) startBtn.disabled = true;
  if (resetBtn !== null) resetBtn.disabled = true;

  const promises = cars.map((car) => {
    const item = container.querySelector<HTMLElement>(`.car-item[data-id="${car.id}"]`);
    const carEl = item?.querySelector<HTMLElement>('.car-svg');
    if (item === null || item === undefined || carEl === null || carEl === undefined) {
      return Promise.resolve(null);
    }
    return raceSingleCar(car, carEl, item);
  });

  const racePromises = promises.map((p) =>
    p.then((result) =>
      result !== null ? result : new Promise<never>(() => undefined),
    ),
  );

  const winner = await Promise.race(racePromises);
  const winnerCar = cars.find((c) => c.id === winner.id);
  if (winnerCar !== undefined) {
    showModal(`🏆 ${winnerCar.name} wygrał wyścig! (${winner.time}s)`);
    await saveWinner(winner.id, winner.time);
  }

  await Promise.allSettled(promises);
  if (resetBtn !== null) resetBtn.disabled = false;
}

export async function resetRace(cars: Car[], container: HTMLElement): Promise<void> {
  const { startBtn, resetBtn } = getRaceButtons();
  if (resetBtn !== null) resetBtn.disabled = true;

  await Promise.allSettled(
    cars.map((car) => {
      const item = container.querySelector<HTMLElement>(`.car-item[data-id="${car.id}"]`);
      const carEl = item?.querySelector<HTMLElement>('.car-svg');
      if (item === null || item === undefined || carEl === null || carEl === undefined) {
        return Promise.resolve();
      }
      return stopCarAnimation(car.id, carEl).then(() => setCarButtonsState(item, false));
    }),
  );

  if (startBtn !== null) startBtn.disabled = false;
}
