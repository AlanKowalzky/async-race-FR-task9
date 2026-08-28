interface PaginationOptions {
  page: number;
  total: number;
  pageSize: number;
  onPrev: () => void;
  onNext: () => void;
}

export function renderPagination(
  container: HTMLElement,
  options: PaginationOptions,
): void {
  const { page, total, pageSize, onPrev, onNext } = options;
  const totalPages = Math.ceil(total / pageSize);

  const wrapper = document.createElement('div');
  wrapper.className = 'pagination';

  const info = document.createElement('span');
  info.className = 'pagination__info';
  info.textContent = `Page ${page} / ${totalPages || 1}`;

  const prevBtn = document.createElement('button');
  prevBtn.textContent = '← Prev';
  prevBtn.className = 'btn btn--secondary';
  prevBtn.disabled = page <= 1;
  prevBtn.addEventListener('click', onPrev);

  const nextBtn = document.createElement('button');
  nextBtn.textContent = 'Next →';
  nextBtn.className = 'btn btn--secondary';
  nextBtn.disabled = page >= totalPages;
  nextBtn.addEventListener('click', onNext);

  wrapper.append(prevBtn, info, nextBtn);
  container.append(wrapper);
}
