import { getCars, deleteCar } from '../../api/garage.js';
import { deleteWinner } from '../../api/winners.js';
import { getState, setState } from '../../state/appState.js';
import { renderGarageControls } from './GarageControls.js';
import { createCarItem } from './CarItem.js';
import { renderPagination } from '../shared/Pagination.js';
import { startRace, resetRace } from './race.js';
import { GARAGE_PAGE_SIZE } from '../../utils/constants.js';
import { HttpError } from '../../api/fetchJson.js';
import type { Car } from '../../types/index.js';

let currentCars: Car[] = [];

async function loadCars(container: HTMLElement): Promise<void> {
  const { garagePage } = getState();
  const { items, total } = await getCars(garagePage, GARAGE_PAGE_SIZE);
  currentCars = items;
  setState({ garageTotal: total });
  renderGarageView(container);
}

function renderCarList(listEl: HTMLElement): void {
  listEl.innerHTML = '';
  for (const car of currentCars) {
    const item = createCarItem(car, {
      onSelect: (selected) => {
        setState({
          updateId: selected.id,
          updateName: selected.name,
          updateColor: selected.color,
        });
      },
      onDelete: async (id) => {
        await deleteCar(id);
        try {
          await deleteWinner(id);
        } catch (error) {
          if (!(error instanceof HttpError && error.status === 404)) throw error;
        }
        await loadCars(listEl.closest<HTMLElement>('.garage-view') ?? document.body);
      },
    });
    listEl.append(item);
  }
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

  renderGarageControls(view, {
    onRefresh: () => loadCars(view),
    onStartRace: () => {
      const listEl = view.querySelector<HTMLElement>('.car-list');
      if (listEl !== null) void startRace(currentCars, listEl);
    },
    onResetRace: () => {
      const listEl = view.querySelector<HTMLElement>('.car-list');
      if (listEl !== null) void resetRace(currentCars, listEl);
    },
  });

  const listEl = document.createElement('div');
  listEl.className = 'car-list';
  renderCarList(listEl);

  renderPagination(view, {
    page: garagePage,
    total: garageTotal,
    pageSize: GARAGE_PAGE_SIZE,
    onPrev: () => {
      setState({ garagePage: garagePage - 1 });
      void loadCars(view);
    },
    onNext: () => {
      setState({ garagePage: garagePage + 1 });
      void loadCars(view);
    },
  });

  view.append(listEl);
  container.append(heading, pageInfo, view);
  void loadCars(view);
}
