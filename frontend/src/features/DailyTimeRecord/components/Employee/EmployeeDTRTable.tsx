import React from 'react';
import { SquarePen, Clock } from 'lucide-react';
import { TABLE_HEADERS } from '../../Constants/employeeDTR.constant';
import { EmployeeDTRRecord, EmployeeDTRFilters, EmployeeInfo } from '../../Utils/employeeDTRUtils';
import { formatDuration } from '@/utils/formatters';
import {
  TableFrame,
  TableStatusBadge,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';

interface EmployeeDTRTableProps {
  currentItems: EmployeeDTRRecord[];
  getStatusBadge: (status: string) => string;
  debouncedSearchQuery: string;
  filters: EmployeeDTRFilters;
  onRequestCorrection: (record: EmployeeDTRRecord) => void;
  employeeInfo: EmployeeInfo | null;
}

export const EmployeeDTRTable: React.FC<EmployeeDTRTableProps> = ({
  currentItems,
  debouncedSearchQuery,
  filters,
  onRequestCorrection,
  employeeInfo,
}) => {
  const hasActiveFilters = Boolean(
    debouncedSearchQuery || Object.values(filters).some((v) => v)
  );
  const headers = [...TABLE_HEADERS, 'Actions'];

  return (
    <TableFrame>
      <table className="saas-table min-w-[920px]">
        <thead>
          <tr>
            {headers.map((header) => {
              const lower = header.toLowerCase();
              const align =
                lower === 'actions' ||
                lower.includes('late') ||
                lower.includes('undertime') ||
                lower.includes('hours')
                  ? 'text-right'
                  : 'text-left';
              return (
                <th key={header} className={align}>
                  {header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {currentItems.length > 0 ? (
            currentItems.map((item) => (
              <tr key={`${item.id}-${item.date}`}>
                <td>
                  <TableStatusBadge label={item.status} />
                </td>
                <td>
                  <TableMonoCell value={employeeInfo?.id || null} />
                </td>
                <td className="text-zinc-700 whitespace-nowrap">
                  {employeeInfo?.department || <span className="text-zinc-400">—</span>}
                </td>
                <td>
                  {item.duties ? (
                    <TableStatusBadge
                      label={item.duties}
                      tone={item.duties.toLowerCase().includes('irregular') ? 'amber' : 'blue'}
                      showDot={false}
                    />
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </td>
                <td>
                  <TableMonoCell value={item.shift || null} />
                </td>
                <td>
                  <TableMonoCell value={item.date} />
                </td>
                <td>
                  <TableMonoCell value={item.timeIn} />
                </td>
                <td>
                  <TableMonoCell value={item.timeOut} />
                </td>
                <td className="text-right">
                  <TableMonoCell
                    value={formatDuration(item.lateMinutes)}
                    tone={item.lateMinutes > 0 ? 'danger' : 'muted'}
                  />
                </td>
                <td className="text-right">
                  <TableMonoCell
                    value={formatDuration(item.undertimeMinutes)}
                    tone={item.undertimeMinutes > 0 ? 'warning' : 'muted'}
                  />
                </td>
                <td className="text-right">
                  <TableMonoCell value={item.hoursWorked} />
                </td>
                <td className="text-right">
                  <TableActionButton
                    onClick={() => onRequestCorrection(item)}
                    title="Request correction"
                    aria-label="Request DTR correction"
                  >
                    <SquarePen className="w-4 h-4" />
                  </TableActionButton>
                </td>
              </tr>
            ))
          ) : (
            <TableEmptyState
              colSpan={headers.length}
              icon={<Clock className="w-5 h-5" strokeWidth={1.75} />}
              title="No DTR records found"
              description={
                hasActiveFilters
                  ? 'Try adjusting your filters or search terms.'
                  : 'No daily time records available.'
              }
            />
          )}
        </tbody>
      </table>
    </TableFrame>
  );
};
