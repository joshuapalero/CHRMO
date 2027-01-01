import React, { memo } from 'react';
import { Clock } from 'lucide-react';
import { formatDate } from './utils/attendanceUtils';
import { formatDuration } from '@/utils/formatters';
import {
  TableFrame,
  TableStatusBadge,
  TablePersonCell,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import TableSkeleton from '@/components/Custom/Shared/TableSkeleton';

interface AttendanceRow {
  employeeId: string;
  employeeName: string;
  department?: string;
  date: string;
  timeIn?: string;
  timeOut?: string;
  status: string;
  lateMinutes: number;
  undertimeMinutes: number;
  overtimeMinutes?: number;
  duties?: string;
  shift?: string;
  id?: string | number;
}

interface AttendanceTableProps {
  data: AttendanceRow[];
  headers: string[];
  isLoading: boolean;
  pagination?: {
    page: number;
    totalPages: number;
    totalItems: number;
    limit: number;
    onPageChange: (page: number) => void;
  };
}

const formatTime = (time?: string): string => {
  if (!time) return '—';
  try {
    const dateObj =
      time.includes('T') || time.includes('-')
        ? new Date(time)
        : new Date(`1970-01-01T${time}`);

    if (isNaN(dateObj.getTime())) return time;

    return dateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return time;
  }
};

const AttendanceTable: React.FC<AttendanceTableProps> = memo(({
  data,
  headers,
  isLoading,
  pagination,
}) => {
  if (isLoading) {
    return <TableSkeleton rows={6} cols={headers.length || 8} hasActions={false} />;
  }

  if (!data || data.length === 0) {
    return (
      <TableFrame>
        <TableEmptyState
          icon={<Clock className="w-5 h-5" strokeWidth={1.75} />}
          title="No attendance records found"
          description="Try adjusting your filters or search terms."
        />
      </TableFrame>
    );
  }

  const startIndex = pagination ? (pagination.page - 1) * pagination.limit : 0;
  const endIndex = pagination
    ? Math.min(startIndex + pagination.limit, pagination.totalItems)
    : data.length;

  const footer = pagination ? (
    <>
      <div className="text-sm text-zinc-600 tabular-nums">
        Showing{' '}
        <span className="font-semibold text-zinc-950">
          {startIndex + 1}–{endIndex}
        </span>{' '}
        of <span className="font-semibold text-zinc-950">{pagination.totalItems}</span> records
      </div>
      <div className="flex items-center gap-1.5">
        <TableActionButton
          variant="bordered"
          onClick={() => pagination.onPageChange(pagination.page - 1)}
          disabled={pagination.page === 1}
        >
          Previous
        </TableActionButton>
        <span className="text-sm px-2.5 text-zinc-700 tabular-nums">
          Page <span className="font-semibold text-zinc-950">{pagination.page}</span> of{' '}
          <span className="font-semibold text-zinc-950">{pagination.totalPages}</span>
        </span>
        <TableActionButton
          variant="bordered"
          onClick={() => pagination.onPageChange(pagination.page + 1)}
          disabled={pagination.page === pagination.totalPages}
        >
          Next
        </TableActionButton>
      </div>
    </>
  ) : undefined;

  return (
    <TableFrame footer={footer}>
      <table className="saas-table min-w-[1040px]">
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th
                key={index}
                className={
                  header.toLowerCase().includes('late') ||
                  header.toLowerCase().includes('undertime')
                    ? 'text-right'
                    : 'text-left'
                }
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={`${row.employeeId}-${row.date}-${row.id || index}`}>
              <td>
                <TableStatusBadge label={row.status || 'Pending'} />
              </td>

              <td>
                <TableMonoCell value={row.employeeId} />
              </td>

              <td>
                <TablePersonCell
                  name={row.employeeName}
                  subtitle={row.department}
                />
              </td>

              <td>
                {row.duties ? (
                  <TableStatusBadge
                    label={row.duties}
                    tone={row.duties.toLowerCase().includes('irregular') ? 'amber' : 'blue'}
                    showDot={false}
                  />
                ) : (
                  <span className="text-zinc-400">—</span>
                )}
              </td>

              <td>
                <TableMonoCell value={row.shift || 'No schedule'} tone={row.shift ? 'default' : 'muted'} />
              </td>

              <td>
                <TableMonoCell value={formatDate(row.date)} />
              </td>

              <td>
                <TableMonoCell value={row.timeIn ? formatTime(row.timeIn) : null} />
              </td>

              <td>
                <TableMonoCell value={row.timeOut ? formatTime(row.timeOut) : null} />
              </td>

              <td className="text-right">
                <TableMonoCell
                  value={formatDuration(row.lateMinutes)}
                  tone={row.lateMinutes > 0 ? 'danger' : 'muted'}
                />
              </td>

              <td className="text-right">
                <TableMonoCell
                  value={formatDuration(row.undertimeMinutes)}
                  tone={row.undertimeMinutes > 0 ? 'warning' : 'muted'}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </TableFrame>
  );
});

AttendanceTable.displayName = 'AttendanceTable';

export default AttendanceTable;
