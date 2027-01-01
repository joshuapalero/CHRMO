import { memo } from 'react';

interface TableSkeletonProps {
  rows?: number;
  cols?: number;
  hasActions?: boolean;
}

const TableSkeleton = memo(({ rows = 5, cols = 4, hasActions = true }: TableSkeletonProps) => {
  return (
    <div className="saas-table-wrap animate-pulse" aria-busy="true" aria-label="Loading table data">
      {/* Header Skeleton */}
      <div className="flex items-center px-4 py-3 border-b border-zinc-200 bg-zinc-50 gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div
            key={`head-${i}`}
            className={`h-3.5 bg-zinc-200 rounded-sm ${i === 0 ? 'w-28' : 'flex-1'}`}
          />
        ))}
        {hasActions && <div className="w-16 h-3.5 bg-zinc-200 rounded-sm ml-auto" />}
      </div>

      {/* Rows Skeleton */}
      <div className="divide-y divide-zinc-100 bg-white">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={`row-${r}`} className="flex items-center px-4 py-3.5 gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={`cell-${r}-${c}`}
                className={`h-3.5 bg-zinc-100 rounded-sm ${c === 0 ? 'w-24' : 'flex-1'}`}
              />
            ))}
            {hasActions && (
              <div className="flex items-center gap-1.5 ml-auto">
                <div className="w-8 h-8 rounded-sm bg-zinc-100" />
                <div className="w-8 h-8 rounded-sm bg-zinc-100" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

TableSkeleton.displayName = 'TableSkeleton';
export default TableSkeleton;
