import { getCar } from '../../api/garage.js';
import { getState, setState } from '../../state/appState.js';
import { svgCar } from '../../utils/svgCar.js';
import type { Winner, SortField, SortOrder } from '../../types/index.js';

type SortCallback = (field: SortField) => void;

const SORT_ICONS: Record<SortOrder, string> = { ASC: ' ▲', DESC: ' ▼' };

function buildHeaderCell(
  text: string,
  field: SortField | null,
  onSort: SortCallback,
): HTMLTableCellElement {
  const th = document.createElement('th');
  const { winnersSortField, winnersSortOrder } = getState();

  if (field === null) {
    th.textContent = text;
    return th;
  }

  th.textContent =
    text + (winnersSortField === field ? SORT_ICONS[winnersSortOrder] : '');
  th.className = 'sortable';
  th.style.cursor = 'pointer';
  th.addEventListener('click', () => onSort(field));
  return th;
}

async function buildRow(
  winner: Winner,
  index: number,
): Promise<HTMLTableRowElement> {
  const tr = document.createElement('tr');

  let color = '#888888';
  let name = `Car #${winner.id}`;

  try {
    const car = await getCar(winner.id);
    color = car.color;
    name = car.name;
  } catch {
    // car may have been deleted – show fallback values
  }

  const cells = [
    String(index),
    '',
    name,
    String(winner.wins),
    `${winner.time}s`,
  ];

  for (const [i, text] of cells.entries()) {
    const td = document.createElement('td');
    if (i === 1) {
      td.innerHTML = svgCar(color);
    } else {
      td.textContent = text;
    }
    tr.append(td);
  }

  return tr;
}

export async function renderWinnersTable(
  container: HTMLElement,
  winners: Winner[],
  pageOffset: number,
  onSort: SortCallback,
): Promise<void> {
  const table = document.createElement('table');
  table.className = 'winners-table';

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headerRow.append(
    buildHeaderCell('№', null, onSort),
    buildHeaderCell('Car', null, onSort),
    buildHeaderCell('Name', null, onSort),
    buildHeaderCell('Wins', 'wins', onSort),
    buildHeaderCell('Best Time', 'time', onSort),
  );
  thead.append(headerRow);

  const tbody = document.createElement('tbody');
  const rows = await Promise.all(
    winners.map((w, i) => buildRow(w, pageOffset + i + 1)),
  );
  for (const row of rows) tbody.append(row);

  table.append(thead, tbody);
  container.append(table);
}
