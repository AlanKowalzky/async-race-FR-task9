import { startEngine, stopEngine, driveCar } from '../../api/engine.js';

const CAR_WIDTH = 80;

interface AnimationState {
  rafId: number;
  startTime: number;
  duration: number;
  trackWidth: number;
}

const animations = new Map<number, AnimationState>();

function getTrackWidth(carElement: HTMLElement): number {
  const track = carElement.closest<HTMLElement>('.car-track');
  if (track === null) return 600;
  return track.getBoundingClientRect().width - CAR_WIDTH;
}

function animate(
  carElement: HTMLElement,
  state: AnimationState,
  id: number,
): void {
  const elapsed = performance.now() - state.startTime;
  const progress = Math.min(elapsed / state.duration, 1);
  carElement.style.transform = `translateX(${progress * state.trackWidth}px) translateY(-50%)`;

  if (progress < 1 && animations.has(id)) {
    state.rafId = requestAnimationFrame(() => animate(carElement, state, id));
  }
}

export async function startCarAnimation(
  id: number,
  carElement: HTMLElement,
): Promise<number> {
  const { velocity, distance } = await startEngine(id);
  const duration = distance / velocity;
  const trackWidth = getTrackWidth(carElement);
  const animState: AnimationState = {
    rafId: 0,
    startTime: performance.now(),
    duration,
    trackWidth,
  };
  animations.set(id, animState);
  animState.rafId = requestAnimationFrame(() =>
    animate(carElement, animState, id),
  );
  return duration;
}

export async function driveCarAnimation(
  id: number,
  carElement: HTMLElement,
): Promise<boolean> {
  const result = await driveCar(id);
  if (!result.success) {
    const animState = animations.get(id);
    if (animState !== undefined) {
      cancelAnimationFrame(animState.rafId);
      animations.delete(id);
    }
    carElement.dataset['broken'] = 'true';
  }
  return result.success;
}

export async function stopCarAnimation(
  id: number,
  carElement: HTMLElement,
): Promise<void> {
  const animState = animations.get(id);
  if (animState !== undefined) {
    cancelAnimationFrame(animState.rafId);
    animations.delete(id);
  }
  await stopEngine(id);
  carElement.style.transform = 'translateX(0) translateY(-50%)';
  delete carElement.dataset['broken'];
}

export function resetCarPosition(carElement: HTMLElement): void {
  const id = Number(carElement.closest<HTMLElement>('.car-item')?.dataset['id']);
  const animState = animations.get(id);
  if (animState !== undefined) {
    cancelAnimationFrame(animState.rafId);
    animations.delete(id);
  }
  carElement.style.transform = 'translateX(0) translateY(-50%)';
  delete carElement.dataset['broken'];
}
