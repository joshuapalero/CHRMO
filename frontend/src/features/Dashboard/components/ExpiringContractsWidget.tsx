import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { differenceInDays, parseISO } from 'date-fns';
import api from '@api/axios';

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  contractEndDate: string;
  department: string;
}

const ExpiringContractsWidget: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExpiring = async () => {
      try {
        // Since we don't have a specific endpoint yet, we might need to fetch all and filter client-side
        // OR ideally use the new endpoint '/api/employees/alerts/expiring-contracts' if we implemented it.
        // For now, let's assume we can fetch employees and filter.
        const response = await api.get('/employees');
        if (response.data.success) {
            const allEmployees: Employee[] = response.data.employees;
            const now = new Date();
            const expiring = allEmployees.filter(emp => {
                if (!emp.contractEndDate) return false;
                const endDate = parseISO(emp.contractEndDate);
                const daysLeft = differenceInDays(endDate, now);
                return daysLeft >= 0 && daysLeft <= 30;
            });
            setEmployees(expiring);
        }
      } catch (error) {
        console.error('Failed to fetch expiring contracts', error);
      } finally {
        setLoading(false);
      }
    };

    fetchExpiring();
  }, []);

  if (loading) return <div className="p-4 bg-white border border-zinc-200 rounded-sm h-40 animate-pulse" />;

  if (employees.length === 0) return null;

  return (
    <div className="bg-white rounded-sm border border-zinc-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="text-amber-700 w-4 h-4 shrink-0" strokeWidth={1.75} />
          <h3 className="text-sm font-semibold text-zinc-950">Expiring contracts</h3>
        </div>
        <span className="text-xs font-medium text-zinc-600 tabular-nums">{employees.length}</span>
      </div>
      <div className="divide-y divide-zinc-100 max-h-60 overflow-y-auto scrollbar-premium">
        {employees.map(emp => (
          <div key={emp.id} className="px-4 py-3 hover:bg-zinc-50 transition-colors flex justify-between items-center gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-950 truncate">{emp.firstName} {emp.lastName}</p>
              <p className="text-xs text-zinc-600 truncate">{emp.department}</p>
            </div>
            <span className="saas-badge bg-amber-50 border-amber-200 text-amber-800 shrink-0 tabular-nums">
              {differenceInDays(parseISO(emp.contractEndDate), new Date())} days left
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExpiringContractsWidget;
