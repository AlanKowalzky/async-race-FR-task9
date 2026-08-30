import { getCars, deleteCar } from '../../api/garage.js';
import { deleteWinner } from '../../api/winners.js';
import { getState, setState } from '../../state/appState.js';
import { renderGarageControls, notifySelectCar } from './garageControls.js';
import { createCarItem } from './carItem.js';
import { renderPagination } from '../shared/pagination.js';
import { startRace, resetRace } from './race.js';
import { GARAGE_PAGE_SIZE } from '../../utils/constants.js';
import { HttpError } from '../../api/fetchJson.js';
import type { Car } from '../../types/index.js';

let currentCars: Car[] = [];

function updateHeading(view: HTMLElement, total: number, page: number): void {
  const h2 = view.querySelector('h2');
  const p = view.querySelector('.page-info');
  if (h2 !== null) h2.textContent = `Garage (${total})`;
  if (p !== null) p.textContent = `Page #${page}`;
}

function renderCarList(listEl: HTMLElement, view: HTMLElement): void {
  listEl.innerHTML = '';
  for (const car of currentCars) {
    const item = createCarItem(car, {
      onSelect: (selected) => {
        setState({
          updateId: selected.id,
          updateName: selected.name,
          updateColor: selected.color,
        });
        notifySelectCar();
      },
      onDelete: async (id) => {
        await deleteCar(id);
        try {
          await deleteWinner(id);
        } catch (error) {
          if (!(error instanceof HttpError && error.status === 404)) throw error;
        }
        await loadCars(view);
      },
    });
    listEl.append(item);
  }
}

async function loadCars(view: HTMLElement): Promise<void> {
  const { garagePage } = getState();
  const { items, total } = await getCars(garagePage, GARAGE_PAGE_SIZE);
  currentCars = items;
  setState({ garageTotal: total });

  const listEl = view.querySelector<HTMLElement>('.car-list');
  if (listEl !== null) renderCarList(listEl, view);
  updateHeading(view, total, garagePage);
}

function renderGaragePagination(
  wrapper: HTMLElement,
  view: HTMLElement,
  page: number,
): void {
  renderPagination(wrapper, {
    page,
    total: getState().garageTotal,
    pageSize: GARAGE_PAGE_SIZE,
    onPrev: () => {
      setState({ garagePage: getState().garagePage - 1 });
      void loadCars(view).then(() => refreshPagination(wrapper, view));
    },
    onNext: () => {
      setState({ garagePage: getState().garagePage + 1 });
      void loadCars(view).then(() => refreshPagination(wrapper, view));
    },
  });
}

async function refreshGarageView(
  view: HTMLElement,
  paginationWrapper: HTMLElement,
): Promise<void> {
  await loadCars(view);
  refreshPagination(paginationWrapper, view);
}

export function renderGarageView(container: HTMLElement): void {
  container.innerHTML = '';
  const { garagePage, garageTotal } = getState();
  const heading = document.createElement('h2');
  heading.textContent = `Garage (${garageTotal})`;

  const pageInfo = document.createElement('p');
  pageInfo.className = 'page-info';
  pageInfo.textContent = `Page #${garagePage}`;

  const view = document.createElement('div');
  view.className = 'garage-view';

  const listEl = document.createElement('div');
  listEl.className = 'car-list';
  const paginationWrapper = document.createElement('div');

  renderGarageControls(view, {
    onRefresh: () => refreshGarageView(view, paginationWrapper),
    onStartRace: () => {
      const listEl = view.querySelector<HTMLElement>('.car-list');
      if (listEl !== null) void startRace(currentCars, listEl);
    },
    onResetRace: () => {
      const listEl = view.querySelector<HTMLElement>('.car-list');
      if (listEl !== null) void resetRace(currentCars, listEl);
    },
  });

  view.append(listEl, paginationWrapper);
  container.append(heading, pageInfo, view);

  void refreshGarageView(view, paginationWrapper);
}

function refreshPagination(wrapper: HTMLElement, view: HTMLElement): void {
  wrapper.innerHTML = '';
  renderGaragePagination(wrapper, view, getState().garagePage);
}
