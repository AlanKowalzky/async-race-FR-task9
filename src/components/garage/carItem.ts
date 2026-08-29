import { svgCar } from '../../utils/svgCar.js';
import {
  startCarAnimation,
  driveCarAnimation,
  stopCarAnimation,
} from './carAnimation.js';
import type { Car } from '../../types/index.js';

interface CarItemCallbacks {
  onSelect: (car: Car) => void;
  onDelete: (id: number) => void;
}

function setButtonsState(
  item: HTMLElement,
  driving: boolean,
): void {
  const startBtn = item.querySelector<HTMLButtonElement>('.btn--start');
  const stopBtn = item.querySelector<HTMLButtonElement>('.btn--stop');
  if (startBtn !== null) startBtn.disabled = driving;
  if (stopBtn !== null) stopBtn.disabled = !driving;
}

async function handleStart(
  id: number,
  carEl: HTMLElement,
  item: HTMLElement,
): Promise<void> {
  setButtonsState(item, true);
  const duration = await startCarAnimation(id, carEl);
  const ms = Math.round(duration / 1000);
  carEl.title = `${ms}s`;
  await driveCarAnimation(id, carEl);
}

async function handleStop(
  id: number,
  carEl: HTMLElement,
  item: HTMLElement,
): Promise<void> {
  await stopCarAnimation(id, carEl);
  setButtonsState(item, false);
}

function buildCarControls(
  car: Car,
  callbacks: CarItemCallbacks,
  carEl: HTMLDivElement,
  item: HTMLElement,
): HTMLDivElement {
  const controls = document.createElement('div');
  controls.className = 'car-item__controls';

  const selectBtn = document.createElement('button');
  selectBtn.textContent = 'Select';
  selectBtn.className = 'btn btn--sm';
  selectBtn.addEventListener('click', () => callbacks.onSelect(car));

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = 'Delete';
  deleteBtn.className = 'btn btn--sm btn--danger';
  deleteBtn.addEventListener('click', () => callbacks.onDelete(car.id));

  const startBtn = document.createElement('button');
  startBtn.textContent = 'A';
  startBtn.className = 'btn btn--engine btn--start';
  startBtn.title = 'Start engine';

  const stopBtn = document.createElement('button');
  stopBtn.textContent = 'B';
  stopBtn.className = 'btn btn--engine btn--stop';
  stopBtn.title = 'Stop engine';
  stopBtn.disabled = true;

  controls.append(selectBtn, deleteBtn, startBtn, stopBtn);
  startBtn.addEventListener('click', () => handleStart(car.id, carEl, item));
  stopBtn.addEventListener('click', () => handleStop(car.id, carEl, item));

  return controls;
}

function buildCarTrack(car: Car): { track: HTMLDivElement; carEl: HTMLDivElement } {
  const track = document.createElement('div');
  track.className = 'car-track';

  const carEl = document.createElement('div');
  carEl.className = 'car-svg';
  carEl.innerHTML = svgCar(car.color);

  const flag = document.createElement('span');
  flag.className = 'car-flag';
  flag.textContent = '🏁';

  track.append(carEl, flag);
  return { track, carEl };
}

export function createCarItem(car: Car, callbacks: CarItemCallbacks): HTMLElement {
  const item = document.createElement('div');
  item.className = 'car-item';
  item.dataset['id'] = String(car.id);

  const { track, carEl } = buildCarTrack(car);
  const controls = buildCarControls(car, callbacks, carEl, item);

  const name = document.createElement('span');
  name.className = 'car-name';
  name.textContent = car.name;

  item.append(controls, name, track);
  return item;
}
