export type PaginationItem = number | "ellipsis";

function pageRange(start: number, end: number): number[] {
  if (end < start) return [];
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export function buildPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 0) return [];
  if (totalPages === 1) return [1];
  if (totalPages <= 7) return pageRange(1, totalPages);

  if (currentPage <= 3) {
    return [...pageRange(1, 3), "ellipsis", ...pageRange(totalPages - 1, totalPages)];
  }

  if (currentPage >= totalPages - 2) {
    return [1, "ellipsis", ...pageRange(totalPages - 2, totalPages)];
  }

  return [
    1,
    "ellipsis",
    ...pageRange(currentPage - 1, currentPage + 1),
    "ellipsis",
    totalPages,
  ];
}

export function clampPage(page: number, totalPages: number): number {
  if (totalPages <= 0) return 1;
  return Math.min(Math.max(1, page), totalPages);
}

export function totalPagesFromCount(total: number, pageSize: number): number {
  if (total <= 0) return 1;
  return Math.max(1, Math.ceil(total / pageSize));
}
