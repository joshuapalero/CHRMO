import React, { useEffect } from 'react';
import { X, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { departmentSchema, DepartmentSchema } from '@/schemas/department';

interface DepartmentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: DepartmentSchema) => Promise<void>;
  initialData?: Partial<DepartmentSchema>;
}

const DepartmentFormModal: React.FC<DepartmentFormModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<DepartmentSchema>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: '',
      description: '',
      headOfDepartment: ''
    }
  });

  useEffect(() => {
    if (isOpen) {
        reset({
            name: initialData?.name || '',
            description: initialData?.description || '',
            headOfDepartment: initialData?.headOfDepartment || ''
        });
    }
  }, [initialData, isOpen, reset]);

  const onFormSubmit: SubmitHandler<DepartmentSchema> = async (data) => {
    await onSubmit(data);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="saas-modal-backdrop">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.14, ease: "easeOut" }}
          className="saas-modal max-w-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="department-form-title"
        >
          <div className="saas-modal-header">
            <h2 id="department-form-title" className="text-base font-semibold text-zinc-950">
              {initialData ? 'Edit department' : 'Add department'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onFormSubmit)}>
            <div className="saas-modal-body space-y-4">
              <div>
                <label className="saas-label">
                  Department name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  {...register('name')}
                  className={`saas-input ${errors.name ? 'border-red-600' : ''}`}
                  placeholder="e.g. Human Resources"
                />
                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="saas-label">Description</label>
                <textarea
                  {...register('description')}
                  className="saas-input resize-none h-24"
                  placeholder="Brief description..."
                />
              </div>

              <div>
                <label className="saas-label">Head of department</label>
                <input
                  type="text"
                  {...register('headOfDepartment')}
                  className="saas-input"
                  placeholder="e.g. Juan Dela Cruz"
                />
              </div>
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
                type="submit"
                disabled={isSubmitting}
                className="saas-btn saas-btn-primary"
              >
                {isSubmitting ? (
                  <>
                    <Loader className="animate-spin w-4 h-4" /> Saving...
                  </>
                ) : 'Save department'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DepartmentFormModal;
