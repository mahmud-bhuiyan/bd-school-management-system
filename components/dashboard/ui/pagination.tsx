"use client";

import { buildPaginationItems, clampPage } from "@/lib/pagination";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  showSummary?: boolean;
  className?: string;
};

const navButtonClassName =
  "inline-flex min-h-10 items-center justify-center rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

const pageButtonClassName =
  "inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-slate-300 px-2 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

const activePageClassName =
  "border-slate-900 bg-slate-900 text-white hover:bg-slate-800 dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300";

export default function Pagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
  showSummary = true,
  className,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const currentPage = clampPage(page, totalPages);
  const items = buildPaginationItems(currentPage, totalPages);

  return (
    <div
      className={
        className ??
        "flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      {showSummary ? (
        <p className="text-center sm:text-left">
          Page {currentPage} of {totalPages}
        </p>
      ) : (
        <span className="sr-only">
          Page {currentPage} of {totalPages}
        </span>
      )}

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-end"
      >
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={disabled || currentPage === 1}
          className={navButtonClassName}
        >
          Previous
        </button>

        {items.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden
              className="inline-flex min-h-10 min-w-8 items-center justify-center px-1 text-sm text-slate-500 dark:text-slate-400"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              disabled={disabled || item === currentPage}
              aria-current={item === currentPage ? "page" : undefined}
              className={`${pageButtonClassName}${item === currentPage ? ` ${activePageClassName}` : ""}`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={disabled || currentPage === totalPages}
          className={navButtonClassName}
        >
          Next
        </button>
      </nav>
    </div>
  );
}
