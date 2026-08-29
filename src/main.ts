import './styles/main.css';
import { renderHeader, updateHeaderButtons } from './components/shared/Header.js';
import { renderGarageView } from './components/garage/GarageView.js';
import { renderWinnersView } from './components/winners/WinnersView.js';
import { getState } from './state/appState.js';

function getAppElement(): HTMLElement {
  const el = document.querySelector<HTMLElement>('#app');
  if (el === null) throw new Error('Root element #app not found');
  return el;
}

const app = getAppElement();
let mainContent: HTMLElement | null = null;

function getMainContent(): HTMLElement {
  if (mainContent !== null) return mainContent;
  const main = document.createElement('main');
  main.id = 'main-content';
  app.append(main);
  mainContent = main;
  return main;
}

function renderView(): void {
  const main = getMainContent();
  main.innerHTML = '';
  const { currentView } = getState();
  if (currentView === 'garage') renderGarageView(main);
  else renderWinnersView(main);
  updateHeaderButtons();
}

renderHeader(app, renderView);
renderView();
