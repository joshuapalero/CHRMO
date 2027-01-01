import React, { memo } from 'react';
import { X, Loader } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
// @ts-ignore
import { deleteDepartment } from '@api/departmentApi';
import { useToastStore } from '@/stores';

interface Department {
  id: number;
  name: string;
}

interface DepartmentDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  department?: Department;
  onSuccess?: () => void;
}

const DepartmentDeleteModal: React.FC<DepartmentDeleteModalProps> = memo(({ isOpen, onClose, department, onSuccess }) => {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await deleteDepartment(id);
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete department');
      }
      return response;
    },
    onSuccess: () => {
        showToast('Department deleted successfully', 'success');
        queryClient.invalidateQueries({ queryKey: ['departments'] });
        onClose();
        if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
        console.error('Failed to delete department', error);
        showToast(error.message || 'Failed to delete department', 'error');
    }
  });

  const handleDelete = () => {
    if (department) {
        deleteMutation.mutate(department.id);
    }
  };

  if (!isOpen || !department) return null;

  return (
    <div className="saas-modal-backdrop">
      <div className="saas-modal max-w-md" role="dialog" aria-modal="true" aria-labelledby="delete-department-title">
        <div className="saas-modal-header">
          <h2 id="delete-department-title" className="text-base font-semibold text-zinc-950">Confirm delete</h2>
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
            <h4 className="text-sm font-semibold text-red-900 mb-1">Warning</h4>
            <p className="text-sm text-red-800 leading-relaxed">
              Are you sure you want to delete <strong>{department.name}</strong>?
            </p>
          </div>
          <p className="text-sm text-zinc-600">This action cannot be undone and may affect assigned employees.</p>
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
            {deleteMutation.isPending ? 'Deleting...' : 'Delete department'}
          </button>
        </div>
      </div>
    </div>
  );
});

DepartmentDeleteModal.displayName = 'DepartmentDeleteModal';

export default DepartmentDeleteModal;
