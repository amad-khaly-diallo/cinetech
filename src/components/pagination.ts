export interface PaginationOptions {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function renderPagination(container: HTMLElement, options: PaginationOptions): void {
  const { currentPage, totalPages, onPageChange } = options;

  if (totalPages <= 1) {
    container.innerHTML = "";
    return;
  }

  const maxVisible = 5;
  const pages: (number | "...")[] = [];

  if (totalPages <= maxVisible + 2) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    const start = Math.max(2, currentPage - 2);
    const end = Math.min(totalPages - 1, currentPage + 2);

    if (start > 2) pages.push("...");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("...");
    pages.push(totalPages);
  }

  container.innerHTML = `
    <nav class="pagination" aria-label="Pagination">
      <button
        class="pagination__btn pagination__prev"
        ${currentPage === 1 ? "disabled" : ""}
        aria-label="Page précédente"
      >&#8592;</button>

      ${pages
        .map((p) =>
          p === "..."
            ? `<span class="pagination__ellipsis">…</span>`
            : `<button
                class="pagination__btn ${p === currentPage ? "active" : ""}"
                data-page="${p}"
                aria-current="${p === currentPage ? "page" : "false"}"
              >${p}</button>`
        )
        .join("")}

      <button
        class="pagination__btn pagination__next"
        ${currentPage === totalPages ? "disabled" : ""}
        aria-label="Page suivante"
      >&#8594;</button>
    </nav>
  `;

  container.querySelector(".pagination__prev")?.addEventListener("click", () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  });

  container.querySelector(".pagination__next")?.addEventListener("click", () => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  });

  container.querySelectorAll<HTMLButtonElement>(".pagination__btn[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const page = parseInt(btn.dataset.page ?? "1", 10);
      if (page !== currentPage) onPageChange(page);
    });
  });
}
