import { getState, setState } from '../../state/appState.js';
import type { ViewName } from '../../types/index.js';

type RenderCallback = () => void;

export function renderHeader(
  container: HTMLElement,
  onNavigate: RenderCallback,
): void {
  const header = document.createElement('header');
  header.className = 'app-header';

  const title = document.createElement('h1');
  title.textContent = 'Async Race';

  const nav = document.createElement('nav');

  const views: ViewName[] = ['garage', 'winners'];
  for (const view of views) {
    const btn = document.createElement('button');
    btn.textContent = view === 'garage' ? 'Garage' : 'Winners';
    btn.className = 'nav-btn';
    btn.dataset['view'] = view;
    btn.addEventListener('click', () => {
      setState({ currentView: view });
      onNavigate();
    });
    nav.append(btn);
  }

  header.append(title, nav);
  container.prepend(header);
}

export function updateHeaderButtons(): void {
  const { currentView } = getState();
  for (const btn of document.querySelectorAll<HTMLButtonElement>('.nav-btn')) {
    btn.classList.toggle('active', btn.dataset['view'] === currentView);
  }
}
