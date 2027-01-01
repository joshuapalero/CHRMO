import React, { memo } from 'react';
import { SquarePen, Trash2, UserPlus, UserMinus, History, Briefcase } from 'lucide-react';
import { type Position } from '@api/plantillaApi';
import {
  TableFrame,
  TableStatusBadge,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import TableSkeleton from '@/components/Custom/Shared/TableSkeleton';

interface PlantillaTableProps {
  loading: boolean;
  error?: string | null;
  positions: Position[];
  onAssign: (pos: Position) => void;
  onVacate: (pos: Position) => void;
  onViewHistory: (pos: Position) => void;
  onEdit: (pos: Position) => void;
  onDelete: (id: number) => void;
}

const PlantillaTable: React.FC<PlantillaTableProps> = ({
  loading,
  error = null,
  positions,
  onAssign,
  onVacate,
  onViewHistory,
  onEdit,
  onDelete,
}) => {
  if (loading) {
    return <TableSkeleton rows={6} cols={7} />;
  }

  if (error) {
    return (
      <TableFrame>
        <div className="py-12 px-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      </TableFrame>
    );
  }

  return (
    <TableFrame>
      <table className="saas-table min-w-[1000px]">
        <thead>
          <tr>
            <th className="text-left">Status</th>
            <th className="text-left">Item no.</th>
            <th className="text-left">Position title</th>
            <th className="text-right">SG / Step</th>
            <th className="text-left">Department</th>
            <th className="text-left">Area</th>
            <th className="text-left">Incumbent</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {positions.length > 0 ? (
            positions.map((pos) => {
              if (!pos) return null;
              return (
                <tr key={pos.id}>
                  <td>
                    <TableStatusBadge
                      label={pos.isVacant ? 'Vacant' : 'Filled'}
                      tone={pos.isVacant ? 'amber' : 'emerald'}
                    />
                  </td>
                  <td>
                    <TableMonoCell value={pos.itemNumber} />
                  </td>
                  <td className="font-medium text-zinc-950">
                    {pos.positionTitle}
                  </td>
                  <td className="text-right">
                    <TableMonoCell value={`SG ${pos.salaryGrade}-${pos.stepIncrement}`} />
                  </td>
                  <td className="text-zinc-700">
                    {pos.departmentName || pos.department || '—'}
                  </td>
                  <td>
                    <div className="flex flex-col">
                      <TableMonoCell value={pos.areaCode} />
                      {(pos.areaType || pos.areaLevel) && (
                        <span className="saas-table-mono text-xs text-zinc-500 mt-0.5">
                          {pos.areaType || '?'}/{pos.areaLevel || '?'}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    {pos.incumbentName ? (
                      <span className="font-medium text-zinc-950">{pos.incumbentName}</span>
                    ) : (
                      <span className="text-zinc-400 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      {pos.isVacant ? (
                        <TableActionButton
                          variant="primary"
                          onClick={() => onAssign(pos)}
                          title="Assign employee"
                          aria-label={`Assign employee to ${pos.itemNumber}`}
                        >
                          <UserPlus className="w-4 h-4" />
                        </TableActionButton>
                      ) : (
                        <TableActionButton
                          onClick={() => onVacate(pos)}
                          title="Vacate position"
                          aria-label={`Vacate ${pos.itemNumber}`}
                        >
                          <UserMinus className="w-4 h-4" />
                        </TableActionButton>
                      )}
                      <TableActionButton
                        onClick={() => onViewHistory(pos)}
                        title="View history"
                        aria-label={`View history for ${pos.itemNumber}`}
                      >
                        <History className="w-4 h-4" />
                      </TableActionButton>
                      <TableActionButton
                        onClick={() => onEdit(pos)}
                        title="Edit position"
                        aria-label={`Edit ${pos.itemNumber}`}
                      >
                        <SquarePen className="w-4 h-4" />
                      </TableActionButton>
                      <TableActionButton
                        variant="danger"
                        onClick={() => onDelete(pos.id)}
                        title="Delete position"
                        aria-label={`Delete ${pos.itemNumber}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </TableActionButton>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <TableEmptyState
              colSpan={8}
              icon={<Briefcase className="w-5 h-5" strokeWidth={1.75} />}
              title="No positions found"
              description="No plantilla positions match your current filters."
            />
          )}
        </tbody>
      </table>
    </TableFrame>
  );
};

export default memo(PlantillaTable);
