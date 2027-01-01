import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  itemsPerPage?: number;
  className?: string;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
  className = '',
}) => {
  if (totalPages <= 1) return null;

  const handlePrevPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const handleFirstPage = () => {
    if (currentPage !== 1) {
      onPageChange(1);
    }
  };

  const handleLastPage = () => {
    if (currentPage !== totalPages) {
      onPageChange(totalPages);
    }
  };

  // Calculate start and end indices for "Showing X-Y of Z"
  const startItem = itemsPerPage ? (currentPage - 1) * itemsPerPage + 1 : undefined;
  const endItem = itemsPerPage ? Math.min(currentPage * itemsPerPage, totalItems || 0) : undefined;

  return (
    <div className={`flex flex-col sm:flex-row justify-between items-center gap-4 mt-5 ${className}`}>
      {totalItems !== undefined && startItem !== undefined && endItem !== undefined && (
        <div className="text-sm text-zinc-600 tabular-nums">
          Showing <span className="font-medium text-zinc-950">{startItem}</span>–<span className="font-medium text-zinc-950">{endItem}</span> of <span className="font-medium text-zinc-950">{totalItems}</span>
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleFirstPage}
          disabled={currentPage === 1}
          className="inline-flex items-center justify-center w-9 h-9 rounded-sm border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          title="First page"
          aria-label="First page"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handlePrevPage}
          disabled={currentPage === 1}
          className="inline-flex items-center gap-1 h-9 px-3 rounded-sm border border-zinc-300 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <div className="flex items-center gap-1 px-2.5 text-sm tabular-nums">
          <span className="font-semibold text-zinc-950">Page {currentPage}</span>
          <span className="text-zinc-600">of {totalPages}</span>
        </div>

        <button
          type="button"
          onClick={handleNextPage}
          disabled={currentPage === totalPages}
          className="inline-flex items-center gap-1 h-9 px-3 rounded-sm border border-zinc-300 bg-white text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleLastPage}
          disabled={currentPage === totalPages}
          className="inline-flex items-center justify-center w-9 h-9 rounded-sm border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
          title="Last page"
          aria-label="Last page"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
