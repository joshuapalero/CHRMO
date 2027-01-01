import React, { memo, useMemo, useCallback } from 'react';
import { Eye, SquarePen, Trash2, FileText } from 'lucide-react';
import { formatDate } from '../Shared/memoUtils';
import {
  TableFrame,
  TableStatusBadge,
  TablePersonCell,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import TableSkeleton from '@/components/Custom/Shared/TableSkeleton';

interface Memo {
  id: number;
  memoNumber: string;
  memoType: string;
  employeeName: string;
  subject: string;
  priority: string;
  status: string;
  createdAt: string;
  employeeId: string | number;
  content?: string;
  effectiveDate?: string;
  acknowledgmentRequired?: boolean;
  acknowledgedAt?: string;
  authorName?: string;
  department?: string;
}

interface MemoRowProps {
  memo: Memo;
  onView: (memo: Memo) => void;
  onEdit: (memo: Memo) => void;
  onDelete: (memo: Memo) => void;
}

const MemoRow: React.FC<MemoRowProps> = memo(({ memo, onView, onEdit, onDelete }) => {
  const handleView = useCallback(() => onView(memo), [memo, onView]);
  const handleEdit = useCallback(() => onEdit(memo), [memo, onEdit]);
  const handleDelete = useCallback(() => onDelete(memo), [memo, onDelete]);

  return (
    <tr>
      <td>
        <TableStatusBadge label={memo.status} />
      </td>
      <td>
        <TableMonoCell value={memo.memoNumber} />
      </td>
      <td className="text-zinc-800 whitespace-nowrap">{memo.memoType}</td>
      <td>
        <TablePersonCell
          name={memo.employeeName}
          subtitle={memo.department || 'No department'}
        />
      </td>
      <td className="text-zinc-800 min-w-[240px] max-w-[380px]">
        <div className="truncate" title={memo.subject}>
          {memo.subject}
        </div>
      </td>
      <td>
        <TableStatusBadge label={memo.priority} />
      </td>
      <td>
        <TableMonoCell value={formatDate(memo.createdAt)} tone="muted" />
      </td>
      <td className="text-right">
        <div className="inline-flex items-center justify-end gap-1">
          <TableActionButton
            onClick={handleView}
            title="View memo"
            aria-label={`View ${memo.memoNumber}`}
          >
            <Eye className="w-4 h-4" />
          </TableActionButton>
          <TableActionButton
            onClick={handleEdit}
            title="Edit memo"
            aria-label={`Edit ${memo.memoNumber}`}
          >
            <SquarePen className="w-4 h-4" />
          </TableActionButton>
          <TableActionButton
            variant="danger"
            onClick={handleDelete}
            title="Delete memo"
            aria-label={`Delete ${memo.memoNumber}`}
          >
            <Trash2 className="w-4 h-4" />
          </TableActionButton>
        </div>
      </td>
    </tr>
  );
});

MemoRow.displayName = 'MemoRow';

interface MemoTableProps {
  memos: Memo[];
  loading: boolean;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onView: (memo: Memo) => void;
  onEdit: (memo: Memo) => void;
  onDelete: (memo: Memo) => void;
}

const MemoTable: React.FC<MemoTableProps> = memo(({
  memos,
  loading,
  page = 1,
  totalPages = 1,
  onPageChange,
  onView,
  onEdit,
  onDelete,
}) => {
  const tableRows = useMemo(() => {
    return memos.map((memo) => (
      <MemoRow
        key={memo.id}
        memo={memo}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    ));
  }, [memos, onView, onEdit, onDelete]);

  if (loading) {
    return <TableSkeleton rows={6} cols={7} />;
  }

  if (memos.length === 0) {
    return (
      <TableFrame>
        <TableEmptyState
          icon={<FileText className="w-5 h-5" strokeWidth={1.75} />}
          title="No memos found"
          description="Create a new memo to get started."
        />
      </TableFrame>
    );
  }

  const footer =
    totalPages > 1 && onPageChange ? (
      <>
        <div className="text-sm text-zinc-600 tabular-nums">
          Page <span className="font-semibold text-zinc-950">{page}</span> of{' '}
          <span className="font-semibold text-zinc-950">{totalPages}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <TableActionButton
            variant="bordered"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            Previous
          </TableActionButton>
          <TableActionButton
            variant="bordered"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            Next
          </TableActionButton>
        </div>
      </>
    ) : undefined;

  return (
    <TableFrame footer={footer}>
      <table className="saas-table min-w-[980px]">
        <thead>
          <tr>
            <th className="text-left">Status</th>
            <th className="text-left">Memo no.</th>
            <th className="text-left">Type</th>
            <th className="text-left">Employee</th>
            <th className="text-left">Subject</th>
            <th className="text-left">Priority</th>
            <th className="text-left">Date</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>{tableRows}</tbody>
      </table>
    </TableFrame>
  );
});

MemoTable.displayName = 'MemoTable';

export default MemoTable;
