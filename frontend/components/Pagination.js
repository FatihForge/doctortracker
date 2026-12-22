'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.total === 0) return null;

  const { page, totalPages, total, limit } = pagination;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#e6e8e4] px-4 py-3.5 sm:flex-row sm:px-6">
      <p className="text-sm text-[#5c6864]">
        Showing <span className="font-medium text-[#161e1c]">{start}</span>–
        <span className="font-medium text-[#161e1c]">{end}</span> of{' '}
        <span className="font-medium text-[#161e1c]">{total}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-xl border border-[#e6e8e4] bg-white px-3 py-1.5 text-sm font-medium text-[#161e1c] transition hover:bg-[#f4f5f2] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>

        <span className="px-2.5 text-sm font-medium text-[#5c6864]">
          Page {page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-xl border border-[#e6e8e4] bg-white px-3 py-1.5 text-sm font-medium text-[#161e1c] transition hover:bg-[#f4f5f2] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
