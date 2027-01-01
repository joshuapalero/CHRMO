import React, { memo, useMemo, useCallback } from 'react';
import { Eye, FileText } from 'lucide-react';
import { formatDate, getEmployeeStatusText } from './Shared/memoUtils';
import {
  TableFrame,
  TableStatusBadge,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import TableSkeleton from '@/components/Custom/Shared/TableSkeleton';

interface Memo {
  id: number;
  memoNumber: string;
  memoType: string;
  subject: string;
  content?: string;
  priority: string;
  status: string;
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgmentRequired?: boolean;
}

interface MemoRowProps {
  memo: Memo;
  onView: (memo: Memo) => void;
}

const MemoRow: React.FC<MemoRowProps> = memo(({ memo, onView }) => {
  const handleView = useCallback(() => onView(memo), [memo, onView]);

  return (
    <tr>
      <td>
        <TableStatusBadge label={getEmployeeStatusText(memo)} />
      </td>
      <td>
        <TableMonoCell value={memo.memoNumber} />
      </td>
      <td className="text-zinc-800 whitespace-nowrap">{memo.memoType}</td>
      <td className="text-zinc-950 font-medium max-w-[360px]">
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
        <TableActionButton
          variant="bordered"
          onClick={handleView}
          title="View memo"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>View</span>
        </TableActionButton>
      </td>
    </tr>
  );
});

MemoRow.displayName = 'MemoRow';

interface EmployeeMemoTableProps {
  memos: Memo[];
  loading: boolean;
  onView: (memo: Memo) => void;
}

const EmployeeMemoTable: React.FC<EmployeeMemoTableProps> = memo(({ memos, loading, onView }) => {
  const tableRows = useMemo(() => {
    return memos.map((memo) => (
      <MemoRow key={memo.id} memo={memo} onView={onView} />
    ));
  }, [memos, onView]);

  if (loading) {
    return <TableSkeleton rows={5} cols={6} />;
  }

  if (memos.length === 0) {
    return (
      <TableFrame>
        <TableEmptyState
          icon={<FileText className="w-5 h-5" strokeWidth={1.75} />}
          title="No memos found"
          description="You don't have any memos at the moment."
        />
      </TableFrame>
    );
  }

  return (
    <TableFrame>
      <table className="saas-table min-w-[820px]">
        <thead>
          <tr>
            <th className="text-left">Status</th>
            <th className="text-left">Memo no.</th>
            <th className="text-left">Type</th>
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

EmployeeMemoTable.displayName = 'EmployeeMemoTable';

export default EmployeeMemoTable;
