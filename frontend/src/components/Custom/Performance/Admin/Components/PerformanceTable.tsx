import React from 'react';
import { ArrowRight, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TABLE_HEADERS } from '@/components/Custom/Performance/constants/adminPerformance.constant';
import { PerformanceTableItem } from '@/components/Custom/Performance/Utils/adminPerformanceUtils';
import TableSkeleton from '@/components/Custom/Shared/TableSkeleton';
import {
  TableFrame,
  TableStatusBadge,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';

interface FiltersState {
  department: string;
  employee: string;
  status: string;
  [key: string]: unknown;
}

interface PerformanceTableProps {
  currentItems: PerformanceTableItem[];
  getStatusBadge: (status: string) => React.ReactNode;
  debouncedSearchQuery: string;
  filters: FiltersState;
  isLoading: boolean;
}

export const PerformanceTable: React.FC<PerformanceTableProps> = ({
  currentItems,
  debouncedSearchQuery,
  filters,
  isLoading,
}) => {
  const navigate = useNavigate();
  const hasActiveFilters = Boolean(
    debouncedSearchQuery ||
      Object.values(filters).some((v) => v && v !== 'All Status')
  );

  const handleView = (
    reviewId?: string | number,
    employeeDbId?: string | number
  ) => {
    if (reviewId) {
      navigate(`/admin-dashboard/performance/reviews/${reviewId}`);
    } else if (employeeDbId) {
      navigate(`/admin-dashboard/performance/reviews/new?employeeId=${employeeDbId}`);
    }
  };

  if (isLoading) {
    return (
      <div className="mt-6">
        <TableSkeleton rows={6} cols={TABLE_HEADERS.length} />
      </div>
    );
  }

  return (
    <div className="mt-6">
      <TableFrame>
        <table className="saas-table min-w-[980px]">
          <thead>
            <tr>
              {TABLE_HEADERS.map((header: string) => (
                <th
                  key={header}
                  className={
                    header.toLowerCase().includes('score') ||
                    header.toLowerCase().includes('rating')
                      ? 'text-right'
                      : 'text-left'
                  }
                >
                  {header}
                </th>
              ))}
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length > 0 ? (
              currentItems.map((item) => (
                <tr
                  key={`${item.id}-${item.reviewId || 'new'}`}
                  className="cursor-pointer"
                  onClick={() => handleView(item.reviewId, item.employeeDbId)}
                >
                  <td>
                    <TableStatusBadge label={item.status} />
                  </td>
                  <td>
                    <TableMonoCell value={item.id} />
                  </td>
                  <td className="font-medium text-zinc-950 whitespace-nowrap">
                    {item.name}
                  </td>
                  <td className="text-zinc-700 whitespace-nowrap">
                    {item.department}
                  </td>
                  <td className="text-zinc-700 whitespace-nowrap">
                    {item.jobTitle}
                  </td>
                  <td>
                    <TableMonoCell value={item.lastEvaluation || null} tone="muted" />
                  </td>
                  <td className="text-right">
                    {item.score ? (
                      <span className="saas-table-mono text-zinc-950 font-semibold text-sm">
                        {item.score}
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-400 italic">Pending</span>
                    )}
                  </td>
                  <td className="text-right">
                    <TableActionButton
                      stopPropagation
                      onClick={() => handleView(item.reviewId, item.employeeDbId)}
                      title="Open review"
                      aria-label={`Open review for ${item.name}`}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </TableActionButton>
                  </td>
                </tr>
              ))
            ) : (
              <TableEmptyState
                colSpan={TABLE_HEADERS.length + 1}
                icon={<BarChart3 className="w-5 h-5" strokeWidth={1.75} />}
                title="No performance records found"
                description={
                  hasActiveFilters
                    ? 'Try adjusting your filters or search terms.'
                    : 'No performance data available yet.'
                }
              />
            )}
          </tbody>
        </table>
      </TableFrame>
    </div>
  );
};
