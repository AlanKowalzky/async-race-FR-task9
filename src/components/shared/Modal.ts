import { WINNER_MODAL_TIMEOUT } from '../../utils/constants.js';

let modalElement: HTMLElement | null = null;
let hideTimer: ReturnType<typeof setTimeout> | null = null;

function getOrCreateModal(): HTMLElement {
  if (modalElement !== null) return modalElement;

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  modal.addEventListener('click', hideModal);
  document.body.append(modal);
  modalElement = modal;

  return modal;
}

export function showModal(message: string): void {
  const modal = getOrCreateModal();
  modal.textContent = message;
  modal.classList.add('modal--visible');

  if (hideTimer !== null) clearTimeout(hideTimer);
  hideTimer = setTimeout(hideModal, WINNER_MODAL_TIMEOUT);
}

export function hideModal(): void {
  modalElement?.classList.remove('modal--visible');
  if (hideTimer !== null) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
}
