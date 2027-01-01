import React, { memo, useState, useCallback } from 'react';
import { SquarePen, Trash2, ChevronDown, ChevronRight, Users, Loader2, Calendar, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { departmentApi } from '@/api/departmentApi';
import DepartmentEmployeeTable from './DepartmentEmployeeTable';
import {
  TableFrame,
  TableMonoCell,
  TableActionButton,
  TableEmptyState,
} from '@/components/CustomUI/DataTablePrimitives';
import TableSkeleton from '@/components/Custom/Shared/TableSkeleton';
import { Department } from '@/types/org';
import { Employee } from '@/types';

const DEPARTMENT_TABLE_HEADERS = [
  { key: 'id', label: 'ID', align: 'left' },
  { key: 'name', label: 'Department name', align: 'left' },
  { key: 'headOfDepartment', label: 'Head of department', align: 'left' },
  { key: 'employeeCount', label: 'Workforce', align: 'right' },
  { key: 'actions', label: 'Actions', align: 'right' },
];

interface DepartmentTableProps {
  departments: Department[];
  loading: boolean;
  onEdit: (dept: Department) => void;
  onDelete: (dept: Department) => void;
  onRemoveEmployee: (employee: Employee, deptId: number) => void;
  onSetSchedule: (dept: Department) => void;
}

const DepartmentTable: React.FC<DepartmentTableProps> = memo(({
  departments,
  loading,
  onEdit,
  onDelete,
  onRemoveEmployee,
  onSetSchedule,
}) => {
  const navigate = useNavigate();
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});
  const [departmentEmployees, setDepartmentEmployees] = useState<Record<number, Employee[]>>({});
  const [loadingEmployees, setLoadingEmployees] = useState<Record<number, boolean>>({});

  const toggleRow = useCallback(async (deptId: number) => {
    const isExpanding = !expandedRows[deptId];
    setExpandedRows((prev) => ({ ...prev, [deptId]: isExpanding }));

    if (isExpanding && !departmentEmployees[deptId]) {
      try {
        setLoadingEmployees((prev) => ({ ...prev, [deptId]: true }));
        const response = await departmentApi.getDepartmentById(String(deptId));
        if (response.success) {
          setDepartmentEmployees((prev) => ({
            ...prev,
            [deptId]: (response.employees as unknown as Employee[]) || [],
          }));
        }
      } catch (error) {
        console.error(`Failed to fetch employees for department ${deptId}:`, error);
      } finally {
        setLoadingEmployees((prev) => ({ ...prev, [deptId]: false }));
      }
    }
  }, [expandedRows, departmentEmployees]);

  const navigateToEmployee = useCallback((employeeId: number) => {
    navigate(`/admin-dashboard/employees/${employeeId}/profile`);
  }, [navigate]);

  if (loading) {
    return <TableSkeleton rows={6} cols={5} />;
  }

  if (departments.length === 0) {
    return (
      <TableFrame>
        <TableEmptyState
          icon={<Building2 className="w-5 h-5" strokeWidth={1.75} />}
          title="No departments found"
          description="Try adjusting your search or add a new department."
        />
      </TableFrame>
    );
  }

  return (
    <TableFrame>
      <table className="saas-table min-w-[900px]">
        <thead>
          <tr>
            <th className="w-11" aria-label="Expand row" />
            {DEPARTMENT_TABLE_HEADERS.map((header) => (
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
          {departments.map((dept, index) => {
            const isExpanded = Boolean(expandedRows[dept.id]);
            const employees = departmentEmployees[dept.id] || [];
            const isLoadingEmp = Boolean(loadingEmployees[dept.id]);
            const memberCount = dept.employeeCount || 0;

            return (
              <React.Fragment key={`${dept.id}-${index}`}>
                <tr className={isExpanded ? '[&>td]:bg-emerald-50/40' : ''}>
                  <td className="w-11">
                    <TableActionButton
                      onClick={() => toggleRow(dept.id)}
                      aria-expanded={isExpanded}
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${dept.name}`}
                      title={isExpanded ? 'Hide employees' : 'Show employees'}
                    >
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </TableActionButton>
                  </td>
                  <td>
                    <TableMonoCell value={`DEPT-${String(index + 1).padStart(3, '0')}`} tone="muted" />
                  </td>
                  <td className="font-medium text-zinc-950">{dept.name}</td>
                  <td className="text-zinc-700">
                    {dept.headOfDepartment || <span className="text-zinc-400 italic">Not assigned</span>}
                  </td>
                  <td className="text-right">
                    <span className="saas-table-mono text-zinc-900 font-medium">
                      {memberCount}
                    </span>
                    <span className="text-xs text-zinc-500 ml-1">
                      {memberCount === 1 ? 'member' : 'members'}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <TableActionButton
                        variant={isExpanded ? 'primary' : 'bordered'}
                        onClick={() => toggleRow(dept.id)}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{isExpanded ? 'Hide' : 'Employees'}</span>
                      </TableActionButton>
                      <TableActionButton
                        onClick={() => onSetSchedule(dept)}
                        title="Set department schedule"
                        aria-label={`Set schedule for ${dept.name}`}
                      >
                        <Calendar className="w-4 h-4" />
                      </TableActionButton>
                      <TableActionButton
                        onClick={() => onEdit(dept)}
                        title="Edit department"
                        aria-label={`Edit ${dept.name}`}
                      >
                        <SquarePen className="w-4 h-4" />
                      </TableActionButton>
                      <TableActionButton
                        variant="danger"
                        onClick={() => onDelete(dept)}
                        title="Delete department"
                        aria-label={`Delete ${dept.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </TableActionButton>
                    </div>
                  </td>
                </tr>
                {isExpanded && (
                  <tr>
                    <td colSpan={6} className="!p-4 !bg-zinc-50/70">
                      <div className="saas-table-wrap">
                        <div className="saas-table-toolbar py-2.5 bg-zinc-50">
                          <span className="text-xs font-semibold text-zinc-800 flex items-center gap-2">
                            <Users className="w-3.5 h-3.5 text-emerald-700" />
                            Employees in {dept.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => navigate(`/admin-dashboard/departments/${dept.id}`)}
                            className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                          >
                            Manage department details
                          </button>
                        </div>
                        <div className="max-h-[380px] overflow-auto scrollbar-premium">
                          {isLoadingEmp ? (
                            <div className="flex items-center justify-center py-10 gap-2.5 text-zinc-600 text-sm">
                              <Loader2 className="animate-spin w-4 h-4 text-emerald-700" />
                              <span>Loading workforce details...</span>
                            </div>
                          ) : (
                            <table className="saas-table">
                              <thead>
                                <tr>
                                  <th className="text-left">Member</th>
                                  <th className="text-left">Employee ID</th>
                                  <th className="text-left">Position</th>
                                  <th className="text-left">Duties</th>
                                  <th className="text-left">Phone</th>
                                  <th className="text-left">Date hired</th>
                                  <th className="text-left">Status</th>
                                  <th className="text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                <DepartmentEmployeeTable
                                  employees={employees}
                                  onViewEmployee={navigateToEmployee}
                                  onEditEmployee={navigateToEmployee}
                                  onRemoveEmployee={(employee) => onRemoveEmployee(employee, dept.id)}
                                />
                              </tbody>
                            </table>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </TableFrame>
  );
});

DepartmentTable.displayName = 'DepartmentTable';

export default DepartmentTable;
