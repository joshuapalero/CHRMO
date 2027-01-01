import React, { memo } from 'react';
import { Eye, Trash2, Users } from 'lucide-react';
import {
  TableFrame,
  TableStatusBadge,
  TablePersonCell,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import TableSkeleton from '@/components/Custom/Shared/TableSkeleton';
import { Employee } from '@/types';

const EMPLOYEE_TABLE_HEADERS = [
  { key: 'employee', label: 'Employee', align: 'left' },
  { key: 'email', label: 'Email', align: 'left' },
  { key: 'department', label: 'Department', align: 'left' },
  { key: 'salaryGrade', label: 'Salary grade', align: 'right' },
  { key: 'position', label: 'Position', align: 'left' },
  { key: 'status', label: 'Status', align: 'left' },
  { key: 'actions', label: 'Actions', align: 'right' },
];

interface EmployeeGridProps {
  employees: Employee[];
  loading: boolean;
  onEmployeeClick: (employee: Employee) => void;
  onEditEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employee: Employee) => void;
}

const EmployeeTable: React.FC<EmployeeGridProps> = ({
  employees,
  loading,
  onEmployeeClick,
  onDeleteEmployee,
}) => {
  if (loading) {
    return <TableSkeleton rows={6} cols={6} />;
  }

  if (employees.length === 0) {
    return (
      <TableFrame>
        <TableEmptyState
          icon={<Users className="w-5 h-5" strokeWidth={1.75} />}
          title="No employees found"
          description="Try adjusting your search or add a new employee."
        />
      </TableFrame>
    );
  }

  return (
    <TableFrame>
      <table className="saas-table min-w-[960px]">
        <thead>
          <tr>
            {EMPLOYEE_TABLE_HEADERS.map((header) => (
              <th
                key={header.key}
                className={header.align === 'right' ? 'text-right' : 'text-left'}
              >
                {header.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {employees.map((employee, index) => {
            const isTerminated = employee.employmentStatus === 'Terminated';
            const fullName = `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'Unnamed employee';
            return (
              <tr
                key={`${employee.id}-${index}`}
                className={`cursor-pointer ${isTerminated ? 'opacity-65' : ''}`}
                onClick={() => onEmployeeClick(employee)}
              >
                <td>
                  <TablePersonCell
                    name={fullName}
                    subtitle={employee.employeeId}
                    avatarUrl={employee.avatarUrl}
                    showAvatar
                    monoSubtitle
                    strikethrough={isTerminated}
                  />
                </td>

                <td className="text-zinc-700 whitespace-nowrap">
                  {employee.email || <span className="text-zinc-400">—</span>}
                </td>

                <td className="text-zinc-800 whitespace-nowrap">
                  {employee.department || <span className="text-zinc-400 italic">Not assigned</span>}
                </td>

                <td className="text-right">
                  <TableMonoCell
                    value={employee.salaryGrade ? `SG ${employee.salaryGrade}` : null}
                  />
                </td>

                <td className="text-zinc-800">
                  {employee.positionTitle || employee.jobTitle || <span className="text-zinc-400">—</span>}
                </td>

                <td>
                  <TableStatusBadge label={employee.employmentStatus || 'Active'} />
                </td>

                <td className="text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <TableActionButton
                      variant="bordered"
                      stopPropagation
                      onClick={() => onEmployeeClick(employee)}
                      title="View employee profile"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </TableActionButton>
                    <TableActionButton
                      variant="danger"
                      stopPropagation
                      onClick={() => onDeleteEmployee(employee)}
                      title="Delete employee"
                      aria-label={`Delete ${fullName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </TableActionButton>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </TableFrame>
  );
};

export default memo(EmployeeTable);
