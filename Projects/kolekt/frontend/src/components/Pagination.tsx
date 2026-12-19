import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '../types/catalog';

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  if (meta.total_pages <= 1) return null;

  const pages = Array.from({ length: meta.total_pages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === meta.total_pages || Math.abs(p - meta.page) <= 1
  );

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1.5">
      <button
        type="button"
        disabled={meta.page <= 1}
        onClick={() => onPageChange(meta.page - 1)}
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:bg-[#F8F8F8] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Prev
      </button>

      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const showEllipsis = prev && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-1.5">
            {showEllipsis && <span className="px-1 text-xs text-[#A3A3A3]">…</span>}
            <button
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === meta.page ? 'page' : undefined}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-medium transition-colors ${
                p === meta.page
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#EAEAEA] bg-white text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
              }`}
            >
              {p}
            </button>
          </span>
        );
      })}

      <button
        type="button"
        disabled={meta.page >= meta.total_pages}
        onClick={() => onPageChange(meta.page + 1)}
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:bg-[#F8F8F8] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </nav>
  );
}

