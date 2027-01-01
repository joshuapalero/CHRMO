import React from 'react';
import { X, Loader } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeApi } from '@/api/employeeApi';
import { useToastStore } from '@/stores';

interface Employee {
  id: number | string;
  firstName?: string;
  lastName?: string;
}

interface DeleteEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  onSuccess?: () => void; 
}

const DeleteEmployeeModal: React.FC<DeleteEmployeeModalProps> = ({
  isOpen,
  onClose,
  employee,
  onSuccess
}) => {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const deleteMutation = useMutation({
    mutationFn: async (id: number | string) => {
      await employeeApi.deleteEmployee(id);
    },
    onSuccess: () => {
      showToast('Employee deleted successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      // Also invalidate stats or other related queries if necessary
      onClose();
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      console.error('Failed to delete employee:', error);
      showToast(error.message || 'Failed to delete employee', 'error');
    }
  });

  const handleDelete = () => {
    if (employee) {
      deleteMutation.mutate(employee.id);
    }
  };

  if (!isOpen || !employee) return null;

  return (
    <div className="saas-modal-backdrop">
      <div className="saas-modal max-w-md" role="dialog" aria-modal="true" aria-labelledby="delete-employee-title">
        <div className="saas-modal-header">
          <h2 id="delete-employee-title" className="text-base font-semibold text-zinc-950">Delete employee</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="saas-modal-body space-y-3">
          <div className="bg-red-50 border border-red-200 rounded-sm p-3.5">
            <h4 className="text-sm font-semibold text-red-900 mb-1">Confirm deletion</h4>
            <p className="text-sm text-red-800 leading-relaxed">
              Are you sure you want to delete <strong>{employee.firstName} {employee.lastName}</strong>?
            </p>
          </div>
          <p className="text-sm text-zinc-600">This action cannot be undone and will remove all associated records.</p>
        </div>

        <div className="saas-modal-footer">
          <button
            type="button"
            onClick={onClose}
            className="saas-btn saas-btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="saas-btn saas-btn-danger"
          >
            {deleteMutation.isPending && <Loader className="animate-spin w-4 h-4" />}
            {deleteMutation.isPending ? 'Deleting...' : 'Delete employee'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteEmployeeModal;
