import React from 'react';
import { SquarePen, FileText, Clock } from 'lucide-react';
import { TABLE_COLUMNS, TableColumn } from '../../Constants/adminDTR.constant';
import { DTRRecord, DTRFilters } from '../../Utils/adminDTRUtils';
import { formatDuration } from '@/utils/formatters';
import {
  TableFrame,
  TableStatusBadge,
  TablePersonCell,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';

interface AdminDTRTableProps {
  currentItems: DTRRecord[];
  getStatusBadge: (status: string) => string;
  debouncedSearchQuery: string;
  filters: DTRFilters;
  onEdit: (item: DTRRecord) => void;
  onReview?: (item: DTRRecord) => void;
}

const getAlignClass = (align: TableColumn['align']): string => {
  switch (align) {
    case 'center':
      return 'text-center';
    case 'right':
      return 'text-right';
    default:
      return 'text-left';
  }
};

const renderCell = (item: DTRRecord, column: TableColumn): React.ReactNode => {
  const value = item[column.key];

  if (column.key === 'status') {
    return <TableStatusBadge label={String(value || 'Pending')} />;
  }

  if (column.key === 'name') {
    const employeeName = item.name || 'Unknown employee';
    const departmentName = item.department || 'No department';
    return (
      <TablePersonCell
        name={employeeName}
        subtitle={departmentName}
        muted={employeeName === 'Unknown employee'}
      />
    );
  }

  if (column.key === 'lateMinutes') {
    const mins = Number(value || 0);
    return (
      <TableMonoCell
        value={formatDuration(mins)}
        tone={mins > 0 ? 'danger' : 'muted'}
      />
    );
  }

  if (column.key === 'undertimeMinutes') {
    const mins = Number(value || 0);
    return (
      <TableMonoCell
        value={formatDuration(mins)}
        tone={mins > 0 ? 'warning' : 'muted'}
      />
    );
  }

  if (column.key === 'duties') {
    const rawValue = String(value ?? '').trim();
    if (
      !rawValue ||
      rawValue === 'undefined' ||
      rawValue === 'null' ||
      rawValue === 'N/A' ||
      rawValue === 'No Schedule'
    ) {
      return <span className="text-zinc-400">—</span>;
    }

    const isIrregular = rawValue.toLowerCase().includes('irregular');
    return (
      <TableStatusBadge
        label={rawValue}
        tone={isIrregular ? 'amber' : 'blue'}
        showDot={false}
      />
    );
  }

  if (
    column.key === 'employeeId' ||
    column.key === 'date' ||
    column.key === 'timeIn' ||
    column.key === 'timeOut' ||
    column.key === 'hoursWorked' ||
    column.key === 'shift'
  ) {
    return <TableMonoCell value={value ? String(value) : null} />;
  }

  return value ? String(value) : <span className="text-zinc-400">—</span>;
};

export const AdminDTRTable: React.FC<AdminDTRTableProps> = ({
  currentItems,
  debouncedSearchQuery,
  filters,
  onEdit,
  onReview,
}) => {
  const hasActiveFilters = Boolean(
    debouncedSearchQuery || Object.values(filters).some((v) => v)
  );

  return (
    <TableFrame>
      <table className="saas-table min-w-[1160px]">
        <thead>
          <tr>
            {TABLE_COLUMNS.map((column) => (
              <th key={column.key} className={getAlignClass(column.align)}>
                {column.header}
              </th>
            ))}
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentItems.length > 0 ? (
            currentItems.map((item) => (
              <tr key={item.id}>
                {TABLE_COLUMNS.map((column) => (
                  <td
                    key={column.key}
                    className={`whitespace-nowrap ${getAlignClass(column.align)}`}
                  >
                    {renderCell(item, column)}
                  </td>
                ))}
                <td className="text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1">
                    {item.correctionStatus === 'Pending' && onReview && (
                      <TableActionButton
                        variant="primary"
                        onClick={() => onReview(item)}
                        title="Review correction request"
                        aria-label="Review correction request"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Review</span>
                      </TableActionButton>
                    )}
                    <TableActionButton
                      onClick={() => onEdit(item)}
                      title="Edit record"
                      aria-label="Edit DTR record"
                    >
                      <SquarePen className="w-4 h-4" />
                    </TableActionButton>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <TableEmptyState
              colSpan={TABLE_COLUMNS.length + 1}
              icon={<Clock className="w-5 h-5" strokeWidth={1.75} />}
              title="No DTR records found"
              description={
                hasActiveFilters
                  ? 'Try adjusting your filters or search terms.'
                  : 'No daily time records are available yet.'
              }
            />
          )}
        </tbody>
      </table>
    </TableFrame>
  );
};
