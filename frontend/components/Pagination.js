'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

function buildPageNumbers(current, total) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set([1, total, current, current - 1, current + 1]);
  return Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
}

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.total === 0) return null;

  const { page, totalPages, total, limit } = pagination;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  const pages = buildPageNumbers(page, totalPages);

  return (
    <div className="flex flex-col items-center justify-between gap-2.5 border-t border-[#ecefe9] px-3 py-3 sm:flex-row sm:gap-3 sm:px-5 sm:py-3.5">
      <p className="text-[12px] text-[#4b5c55] sm:text-[12.5px]">
        Showing{' '}
        <span className="font-medium text-[#141c19]">
          {start}–{end}
        </span>{' '}
        of <span className="font-medium text-[#141c19]">{total}</span>
      </p>

      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-[#e5e8e2] bg-white px-3 text-[12.5px] font-medium text-[#33443e] transition hover:bg-[#f4f5f1] hover:text-[#141c19] disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8 sm:rounded-lg sm:px-0"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sm:hidden">Prev</span>
        </button>

        <span className="text-[12.5px] font-medium text-[#3f4d47] tabular-nums sm:hidden">
          Page {page} / {totalPages}
        </span>

        <div className="hidden items-center gap-1 sm:flex">
          {pages.map((p, idx) => {
            const prev = pages[idx - 1];
            const showDots = prev && p - prev > 1;
            const active = p === page;
            return (
              <span key={p} className="inline-flex items-center gap-1">
                {showDots && (
                  <span className="px-1 text-xs text-[#4b5c55]">…</span>
                )}
                <button
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[12.5px] font-medium transition ${
                    active
                      ? 'bg-[#151b18] text-white'
                      : 'text-[#33443e] hover:bg-[#ecefe9] hover:text-[#141c19]'
                  }`}
                >
                  {p}
                </button>
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-[#e5e8e2] bg-white px-3 text-[12.5px] font-medium text-[#33443e] transition hover:bg-[#f4f5f1] hover:text-[#141c19] disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8 sm:rounded-lg sm:px-0"
        >
          <span className="sm:hidden">Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
