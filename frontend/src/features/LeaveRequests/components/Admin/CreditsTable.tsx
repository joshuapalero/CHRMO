import React, { useState, useEffect } from 'react';
import { Search, SquarePen, Trash2, Plus, Loader2, Wallet } from 'lucide-react';
import Pagination from '@/components/CustomUI/Pagination';
import {
  TableFrame,
  TablePersonCell,
  TableMonoCell,
  TableStatusBadge,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import { LeaveCredit } from '../../types';

interface CreditsTableProps {
  credits: LeaveCredit[];
  loading: boolean;
  pagination: {
    page: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  };
  onPageChange: (page: number) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onAdd: () => void;
  onEdit: (credit: LeaveCredit) => void;
  onDelete: (credit: LeaveCredit) => void;
}

const CreditsTable: React.FC<CreditsTableProps> = ({
  credits,
  loading,
  pagination,
  onPageChange,
  searchTerm,
  onSearchChange,
  onAdd,
  onEdit,
  onDelete,
}) => {
  const { page, totalPages, totalItems, limit } = pagination;
  const [localSearch, setLocalSearch] = useState(searchTerm);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== searchTerm) {
        onSearchChange(localSearch);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [localSearch, searchTerm, onSearchChange]);

  useEffect(() => {
    if (searchTerm !== localSearch) {
      setLocalSearch(searchTerm);
    }
  }, [searchTerm]);

  const toolbar = (
    <>
      <h3 className="text-base font-semibold text-zinc-950">Employee leave balances</h3>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search employee..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="saas-input pl-9 min-h-[38px] py-1.5 text-sm w-60"
          />
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="saas-btn saas-btn-primary min-h-[38px] py-1.5 px-3.5 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add credit</span>
        </button>
      </div>
    </>
  );

  const footer =
    totalPages > 1 ? (
      <div className="w-full">
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          onPageChange={onPageChange}
          itemsPerPage={limit}
          className="mt-0"
        />
      </div>
    ) : undefined;

  return (
    <TableFrame toolbar={toolbar} footer={footer}>
      <table className="saas-table min-w-[920px]">
        <thead>
          <tr>
            <th className="text-left">Employee ID</th>
            <th className="text-left">Employee</th>
            <th className="text-left">Credit type</th>
            <th className="text-right">Balance</th>
            <th className="text-left">Usage</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={6} className="py-12 text-center">
                <div className="inline-flex items-center gap-2 text-sm text-zinc-600">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                  <span>Loading credits...</span>
                </div>
              </td>
            </tr>
          ) : credits.length === 0 ? (
            <TableEmptyState
              colSpan={6}
              icon={<Wallet className="w-5 h-5" strokeWidth={1.75} />}
              title="No credit records found"
              description="Try adjusting your search or add a new leave credit balance."
            />
          ) : (
            credits.map((credit, idx) => {
              const fullName =
                credit.firstName || credit.lastName
                  ? `${credit.firstName || ''} ${credit.lastName || ''}`.trim()
                  : 'Unknown employee';

              return (
                <tr key={credit.id ?? idx}>
                  <td>
                    <TableMonoCell value={credit.employeeId || null} />
                  </td>
                  <td>
                    <TablePersonCell
                      name={fullName}
                      subtitle={credit.department || 'No department'}
                    />
                  </td>
                  <td className="text-zinc-800 whitespace-nowrap">
                    {credit.creditType}
                  </td>
                  <td className="text-right">
                    <TableMonoCell
                      value={Number(credit.balance).toFixed(2)}
                      tone="emerald"
                    />
                  </td>
                  <td>
                    {credit.daysUsedWithPay > 0 || credit.daysUsedWithoutPay > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {credit.daysUsedWithPay > 0 && (
                          <TableStatusBadge
                            label={`${credit.daysUsedWithPay}d paid`}
                            tone="emerald"
                            showDot={false}
                          />
                        )}
                        {credit.daysUsedWithoutPay > 0 && (
                          <TableStatusBadge
                            label={`${credit.daysUsedWithoutPay}d unpaid`}
                            tone="zinc"
                            showDot={false}
                          />
                        )}
                      </div>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <TableActionButton
                        onClick={() => onEdit(credit)}
                        title="Edit balance"
                        aria-label={`Edit balance for ${fullName}`}
                      >
                        <SquarePen className="w-4 h-4" />
                      </TableActionButton>
                      <TableActionButton
                        variant="danger"
                        onClick={() => onDelete(credit)}
                        title="Delete credit"
                        aria-label={`Delete credit for ${fullName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </TableActionButton>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </TableFrame>
  );
};

export default CreditsTable;
