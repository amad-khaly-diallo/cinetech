// This component renders page number buttons for navigating large lists.
// It shows up to 5 page numbers at a time, with "..." when there are gaps.

export interface PaginationOptions {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void; // Called with the new page number when the user clicks
}

// Builds the pagination buttons inside the given container element.
// If there is only one page (or none), the container is cleared and nothing is shown.
export function renderPagination(container: HTMLElement, options: PaginationOptions): void {
  const { currentPage, totalPages, onPageChange } = options;

  if (totalPages <= 1) {
    container.innerHTML = "";
    return;
  }

  // Decide which page numbers to show.
  // Always show page 1 and the last page.
  // Show up to 5 pages around the current page.
  // Use "..." to replace hidden page numbers.
  const maxVisible = 5;
  const pages: (number | "...")[] = [];

  if (totalPages <= maxVisible + 2) {
    // Not many pages, so show all of them.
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

  // Attach a click listener to each numbered page button.
  container.querySelectorAll<HTMLButtonElement>(".pagination__btn[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const page = parseInt(btn.dataset.page ?? "1", 10);
      if (page !== currentPage) onPageChange(page);
    });
  });
}
