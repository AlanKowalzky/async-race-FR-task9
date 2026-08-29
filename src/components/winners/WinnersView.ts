import { getWinners } from '../../api/winners.js';
import { getState, setState } from '../../state/appState.js';
import { renderWinnersTable } from './WinnersTable.js';
import { renderPagination } from '../shared/Pagination.js';
import { WINNERS_PAGE_SIZE } from '../../utils/constants.js';
import type { SortField } from '../../types/index.js';

let viewContainer: HTMLElement | null = null;

function toggleSort(field: SortField): void {
  const { winnersSortField, winnersSortOrder } = getState();
  if (winnersSortField === field) {
    setState({ winnersSortOrder: winnersSortOrder === 'ASC' ? 'DESC' : 'ASC' });
  } else {
    setState({ winnersSortField: field, winnersSortOrder: 'ASC' });
  }
  if (viewContainer !== null) void loadAndRender(viewContainer);
}

async function loadAndRender(container: HTMLElement): Promise<void> {
  const { winnersPage, winnersSortField, winnersSortOrder } = getState();
  const { items, total } = await getWinners(
    winnersPage,
    WINNERS_PAGE_SIZE,
    winnersSortField,
    winnersSortOrder,
  );
  setState({ winnersTotal: total });

  container.innerHTML = '';

  const heading = document.createElement('h2');
  heading.textContent = `Winners (${total})`;

  const pageInfo = document.createElement('p');
  pageInfo.className = 'page-info';
  pageInfo.textContent = `Page #${winnersPage}`;

  const tableWrapper = document.createElement('div');
  tableWrapper.className = 'winners-wrapper';

  const pageOffset = (winnersPage - 1) * WINNERS_PAGE_SIZE;
  await renderWinnersTable(tableWrapper, items, pageOffset, toggleSort);

  renderPagination(tableWrapper, {
    page: winnersPage,
    total,
    pageSize: WINNERS_PAGE_SIZE,
    onPrev: () => {
      setState({ winnersPage: winnersPage - 1 });
      void loadAndRender(container);
    },
    onNext: () => {
      setState({ winnersPage: winnersPage + 1 });
      void loadAndRender(container);
    },
  });

  container.append(heading, pageInfo, tableWrapper);
}

export function renderWinnersView(container: HTMLElement): void {
  viewContainer = container;
  void loadAndRender(container);
}
