import React from 'react';
import { CheckCircle, CalendarOff } from 'lucide-react';
import { EmployeeLeaveRequest } from '../../types';
import { useLeaveStore } from '@/stores/leaveStore';
import {
  TableFrame,
  TableStatusBadge,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';

interface TableProps {
  data: EmployeeLeaveRequest[];
  searchQuery: string;
  onFinalize?: (request: EmployeeLeaveRequest) => void;
}

const formatLeaveDate = (value: string): string => {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const Table: React.FC<TableProps> = ({ data, searchQuery, onFinalize }) => {
  const { filters } = useLeaveStore();

  const hasActiveFilters = Boolean(
    searchQuery || Object.values(filters).some((v) => v !== '' && v !== undefined)
  );

  return (
    <TableFrame>
      <table className="saas-table min-w-[1080px]">
        <thead>
          <tr>
            <th className="text-left">Employee ID</th>
            <th className="text-left">Request ID</th>
            <th className="text-left">Department</th>
            <th className="text-left">Leave type</th>
            <th className="text-left">Payment</th>
            <th className="text-left">From date</th>
            <th className="text-left">To date</th>
            <th className="text-left">Status</th>
            <th className="text-right">Credits</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item) => (
              <tr key={item.id}>
                <td>
                  <TableMonoCell value={item.employeeId || null} />
                </td>
                <td>
                  <TableMonoCell value={`#${String(item.id).slice(-6).toUpperCase()}`} tone="muted" />
                </td>
                <td className="text-zinc-700 whitespace-nowrap">
                  {item.department || <span className="text-zinc-400">—</span>}
                </td>
                <td className="text-zinc-950 font-medium whitespace-nowrap">
                  {item.leaveType}
                </td>
                <td>
                  <TableStatusBadge
                    label={item.isWithPay ? 'With pay' : 'Without pay'}
                    tone={item.isWithPay ? 'emerald' : 'zinc'}
                    showDot={false}
                  />
                </td>
                <td>
                  <TableMonoCell value={formatLeaveDate(item.startDate)} />
                </td>
                <td>
                  <TableMonoCell value={formatLeaveDate(item.endDate)} />
                </td>
                <td>
                  <TableStatusBadge label={item.status} />
                </td>
                <td className="text-right">
                  <TableMonoCell value={`${Number(item.workingDays || 0).toFixed(1)} d`} />
                </td>
                <td className="text-right">
                  {item.status === 'Processing' && onFinalize ? (
                    <TableActionButton
                      variant="primary"
                      onClick={() => onFinalize(item)}
                      title="Finalize request"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Finalize</span>
                    </TableActionButton>
                  ) : item.status !== 'Pending' && item.status !== 'Processing' ? (
                    <span className="text-xs text-zinc-500 whitespace-nowrap">Archived</span>
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <TableEmptyState
              colSpan={10}
              icon={<CalendarOff className="w-5 h-5" strokeWidth={1.75} />}
              title="No leave requests found"
              description={
                hasActiveFilters
                  ? 'Try adjusting your filters or search terms.'
                  : 'No leave requests available.'
              }
            />
          )}
        </tbody>
      </table>
    </TableFrame>
  );
};

export default Table;
