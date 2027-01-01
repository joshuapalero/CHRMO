import React from 'react';
import { AdminLeaveRequest } from '../../types';
import { CheckCircle, XCircle, FileText, CalendarOff } from 'lucide-react';
import {
  TableFrame,
  TableStatusBadge,
  TablePersonCell,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';

interface TableProps {
  data: AdminLeaveRequest[];
  onOpenApprove: (request: AdminLeaveRequest) => void;
  onOpenReject: (request: AdminLeaveRequest) => void;
  onOpenProcess?: (request: AdminLeaveRequest) => void;
}

const formatLeaveDate = (value: string): string => {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const Table: React.FC<TableProps> = ({ data, onOpenApprove, onOpenReject, onOpenProcess }) => {
  return (
    <TableFrame>
      <table className="saas-table min-w-[1200px]">
        <thead>
          <tr>
            <th className="text-left">Employee ID</th>
            <th className="text-left">Employee</th>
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
            data.map((item) => {
              const fullName =
                `${item.firstName || ''} ${item.lastName || ''}`.trim() || 'Unknown employee';
              return (
                <tr key={item.id}>
                  <td>
                    <TableMonoCell value={item.employeeId || null} />
                  </td>
                  <td>
                    <TablePersonCell
                      name={fullName}
                      subtitle={item.department || 'No department'}
                    />
                  </td>
                  <td className="text-zinc-900 font-medium whitespace-nowrap">
                    {item.leaveType || '—'}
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
                    <div className="flex flex-col items-end">
                      <span className="saas-table-mono text-zinc-950 font-semibold">
                        {Number(item.workingDays || 0).toFixed(1)} d
                      </span>
                      {item.currentBalance !== undefined && (
                        <span className="saas-table-mono text-xs text-zinc-500 mt-0.5">
                          Bal {Number(item.currentBalance).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {(item.status === 'Pending' || item.status === 'Finalizing') && (
                        <>
                          <TableActionButton
                            variant="primary"
                            onClick={() => onOpenApprove(item)}
                            title="Approve request"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </TableActionButton>
                          {item.status === 'Pending' && onOpenProcess && (
                            <TableActionButton
                              variant="bordered"
                              onClick={() => onOpenProcess(item)}
                              title="Process request"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Process</span>
                            </TableActionButton>
                          )}
                          <TableActionButton
                            variant="danger"
                            onClick={() => onOpenReject(item)}
                            title="Reject request"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </TableActionButton>
                        </>
                      )}

                      {item.status === 'Processing' && (
                        <span className="text-xs text-sky-700 font-medium whitespace-nowrap">
                          Waiting for employee
                        </span>
                      )}

                      {(item.status === 'Approved' ||
                        item.status === 'Rejected' ||
                        item.status === 'Cancelled') && (
                        <span className="text-xs text-zinc-500 whitespace-nowrap">
                          Archived
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <TableEmptyState
              colSpan={9}
              icon={<CalendarOff className="w-5 h-5" strokeWidth={1.75} />}
              title="No leave applications found"
              description="No leave requests match the current filters."
            />
          )}
        </tbody>
      </table>
    </TableFrame>
  );
};

export default Table;
