import './styles/main.css';
import { renderHeader, updateHeaderButtons } from './components/shared/header.js';
import { renderGarageView } from './components/garage/garageView.js';
import { renderWinnersView } from './components/winners/winnersView.js';
import { getState } from './state/appState.js';

function getAppElement(): HTMLElement {
  const el = document.querySelector<HTMLElement>('#app');
  if (el === null) throw new Error('Root element #app not found');
  return el;
}

function getOrCreateMain(app: HTMLElement): HTMLElement {
  const existing = app.querySelector<HTMLElement>('#main-content');
  if (existing !== null) return existing;
  const main = document.createElement('main');
  main.id = 'main-content';
  app.append(main);
  return main;
}

const app = getAppElement();

export function renderView(): void {
  const main = getOrCreateMain(app);
  main.innerHTML = '';
  const { currentView } = getState();
  if (currentView === 'garage') {
    renderGarageView(main);
  } else {
    renderWinnersView(main);
  }
  updateHeaderButtons();
}

renderHeader(app, renderView);
renderView();
