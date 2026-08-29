import { startCarAnimation, driveCarAnimation, stopCarAnimation } from './carAnimation.js';
import { saveWinner } from '../../api/winners.js';
import { showModal } from '../shared/Modal.js';
import type { Car } from '../../types/index.js';

interface RaceResult {
  id: number;
  time: number;
}

async function raceSingleCar(
  car: Car,
  carEl: HTMLElement,
  item: HTMLElement,
): Promise<RaceResult | null> {
  const startBtn = item.querySelector<HTMLButtonElement>('.btn--start');
  const stopBtn = item.querySelector<HTMLButtonElement>('.btn--stop');
  if (startBtn !== null) startBtn.disabled = true;
  if (stopBtn !== null) stopBtn.disabled = false;

  const startTime = performance.now();
  const duration = await startCarAnimation(car.id, carEl);
  void duration;

  const success = await driveCarAnimation(car.id, carEl);
  if (!success) return null;

  const elapsed = (performance.now() - startTime) / 1000;
  return { id: car.id, time: Math.round(elapsed * 100) / 100 };
}

export async function startRace(
  cars: Car[],
  container: HTMLElement,
): Promise<void> {
  const startRaceBtn = document.querySelector<HTMLButtonElement>('#btn-start-race');
  const resetRaceBtn = document.querySelector<HTMLButtonElement>('#btn-reset-race');
  if (startRaceBtn !== null) startRaceBtn.disabled = true;
  if (resetRaceBtn !== null) resetRaceBtn.disabled = true;

  const promises = cars.map((car) => {
    const item = container.querySelector<HTMLElement>(`.car-item[data-id="${car.id}"]`);
    const carEl = item?.querySelector<HTMLElement>('.car-svg');
    if (item === null || item === undefined || carEl === null || carEl === undefined) {
      return Promise.resolve(null);
    }
    return raceSingleCar(car, carEl, item);
  });

  const winner = await Promise.race(
    promises.map((p) =>
      p.then((result) => (result !== null ? result : new Promise<never>(() => undefined))),
    ),
  );

  const winnerCar = cars.find((c) => c.id === winner.id);
  if (winnerCar !== undefined) {
    showModal(`🏆 ${winnerCar.name} wygrał wyścig! (${winner.time}s)`);
    await saveWinner(winner.id, winner.time);
  }

  await Promise.allSettled(promises);
  if (resetRaceBtn !== null) resetRaceBtn.disabled = false;
}

export async function resetRace(
  cars: Car[],
  container: HTMLElement,
): Promise<void> {
  const startRaceBtn = document.querySelector<HTMLButtonElement>('#btn-start-race');
  const resetRaceBtn = document.querySelector<HTMLButtonElement>('#btn-reset-race');
  if (resetRaceBtn !== null) resetRaceBtn.disabled = true;

  await Promise.allSettled(
    cars.map((car) => {
      const item = container.querySelector<HTMLElement>(`.car-item[data-id="${car.id}"]`);
      const carEl = item?.querySelector<HTMLElement>('.car-svg');
      if (item === null || item === undefined || carEl === null || carEl === undefined) {
        return Promise.resolve();
      }
      const startBtn = item.querySelector<HTMLButtonElement>('.btn--start');
      const stopBtn = item.querySelector<HTMLButtonElement>('.btn--stop');
      return stopCarAnimation(car.id, carEl).then(() => {
        if (startBtn !== null) startBtn.disabled = false;
        if (stopBtn !== null) stopBtn.disabled = true;
      });
    }),
  );

  if (startRaceBtn !== null) startRaceBtn.disabled = false;
}
