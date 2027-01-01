import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Loader } from 'lucide-react';
import { plantillaApi, type Position } from '@/api/plantillaApi';
import { plantillaSchema, PlantillaSchema } from '@/schemas/plantilla';
import Combobox from '@/components/Custom/Combobox';

interface PlantillaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  departments: { id: number; name: string }[];
  position?: Position | null;
  onSubmit: (data: PlantillaSchema) => Promise<void>;
  isProcessing?: boolean;
}

const PlantillaFormModal: React.FC<PlantillaFormModalProps> = ({ 
  isOpen, 
  onClose, 
  mode, 
  departments, 
  position, 
  onSubmit, 
  isProcessing = false 
}) => {
  const form = useForm<PlantillaSchema>({
    resolver: zodResolver(plantillaSchema),
    defaultValues: {
      itemNumber: '',
      positionTitle: '',
      salaryGrade: 1,
      stepIncrement: 1,
      monthlySalary: 0,
      departmentId: 0, 
      department: '',
      isVacant: true,
      areaCode: '',
      areaType: 'M',
      areaLevel: 'S'
    }
  });

  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = form;

  const salaryGrade = watch('salaryGrade');
  const stepIncrement = watch('stepIncrement');

  // Reset form when modal opens or mode changes
  useEffect(() => {
    if (isOpen) {
      if (mode === 'edit' && position) {
        reset({
          itemNumber: position.itemNumber,
          positionTitle: position.positionTitle,
          salaryGrade: Number(position.salaryGrade),
          stepIncrement: Number(position.stepIncrement),
          monthlySalary: Number(position.monthlySalary),
          departmentId: position.departmentId ? Number(position.departmentId) : 0,
          department: position.department || '',
          isVacant: Boolean(position.isVacant),
          areaCode: position.areaCode || '',
          areaType: position.areaType || 'M',
          areaLevel: position.areaLevel || 'S'
        });
      } else {
        // Strict reset for create mode
        reset({
           itemNumber: '',
           positionTitle: '',
           salaryGrade: 1,
           stepIncrement: 1,
           monthlySalary: 0,
           departmentId: 0,
           department: '',
           isVacant: true,
           areaCode: '',
           areaType: 'M',
           areaLevel: 'S'
        });
      }
    }
  }, [isOpen, mode, position, reset]);

  // Auto-fetch salary with cleanup to prevent memory leaks
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    if (isOpen && salaryGrade && stepIncrement) {
        const fetchSalary = async () => {
            try {
                // Assuming getSalarySchedule might support signal in future, or we just ignore result
                const res = await plantillaApi.getSalarySchedule(salaryGrade, stepIncrement);
                if (isMounted && res.data.success && res.data.monthlySalary) {
                    setValue('monthlySalary', Number(res.data.monthlySalary));
                }
            } catch (err) {
                if (isMounted) {
                    console.error("Failed to fetch suggested salary", err);
                }
            }
        };

        const timer = setTimeout(fetchSalary, 500);
        return () => {
            isMounted = false;
            clearTimeout(timer);
            controller.abort();
        };
    }
    return () => { isMounted = false; };
  }, [salaryGrade, stepIncrement, isOpen, setValue]);

  const onFormSubmit = async (data: PlantillaSchema) => {
    // Ensure numeric types are strictly numbers before sending
    const formattedData: PlantillaSchema = {
        ...data,
        salaryGrade: Number(data.salaryGrade),
        stepIncrement: Number(data.stepIncrement),
        monthlySalary: Number(data.monthlySalary),
        departmentId: Number(data.departmentId)
    };
    await onSubmit(formattedData);
  };

  if (!isOpen) return null;

  return (
    <div className="saas-modal-backdrop">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="saas-modal max-w-xl z-10 relative flex flex-col max-h-[90vh]" role="dialog" aria-modal="true" aria-labelledby="plantilla-modal-title">
        {/* Header */}
        <div className="saas-modal-header">
          <h2 id="plantilla-modal-title" className="text-base font-semibold text-zinc-950">
            {mode === 'create' ? 'Add new position' : 'Edit position'}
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

        {/* Form */}
        <form onSubmit={handleSubmit(onFormSubmit)} className="flex flex-col flex-1 min-h-0">
          <div className="saas-modal-body space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="saas-label">Item number *</label>
                <input
                  type="text"
                  {...register('itemNumber')}
                  className={`saas-input saas-cell-mono ${errors.itemNumber ? 'border-red-600' : ''}`}
                  placeholder="e.g. ADOF3-1"
                />
                {errors.itemNumber && <p className="text-xs text-red-600 mt-1">{errors.itemNumber.message}</p>}
              </div>
              <div>
                <label className="saas-label">Salary grade (1-33) *</label>
                <input
                  type="number" min={1} max={33}
                  {...register('salaryGrade', { valueAsNumber: true })}
                  className={`saas-input tabular-nums ${errors.salaryGrade ? 'border-red-600' : ''}`}
                />
                {errors.salaryGrade && <p className="text-xs text-red-600 mt-1">{errors.salaryGrade.message}</p>}
              </div>
            </div>

            <div>
              <label className="saas-label">Position title *</label>
              <input
                type="text"
                {...register('positionTitle')}
                className={`saas-input ${errors.positionTitle ? 'border-red-600' : ''}`}
                placeholder="e.g. Administrative Officer III"
              />
              {errors.positionTitle && <p className="text-xs text-red-600 mt-1">{errors.positionTitle.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="saas-label">Step increment</label>
                <input
                  type="number" min={1} max={8}
                  {...register('stepIncrement', { valueAsNumber: true })}
                  className="saas-input tabular-nums"
                />
              </div>
              <div>
                <label className="saas-label">Monthly salary</label>
                <input
                  type="number" step="0.01"
                  {...register('monthlySalary', { valueAsNumber: true })}
                  readOnly
                  className="saas-input bg-zinc-50 text-zinc-600 cursor-not-allowed tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="saas-label">Department *</label>
              <Combobox
                options={departments.map(dept => ({ value: dept.id.toString(), label: dept.name }))}
                value={watch('departmentId').toString()}
                onChange={(val) => setValue('departmentId', Number(val))}
                placeholder="Select department"
                error={Boolean(errors.departmentId)}
              />
              {errors.departmentId && <p className="text-xs text-red-600 mt-1">{errors.departmentId.message}</p>}
            </div>

            <div className="pt-4 border-t border-zinc-200">
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-semibold text-zinc-950">Area classification</h3>
                <span className="text-xs text-zinc-500">CSC compliance</span>
              </div>
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-3">
                  <label className="saas-label">Area code</label>
                  <input
                    type="text"
                    {...register('areaCode')}
                    className="saas-input saas-cell-mono"
                    placeholder="e.g. REG-01"
                  />
                </div>
                <div className="col-span-5">
                  <label className="saas-label">Area type</label>
                  <Combobox
                    options={[
                      { value: 'R', label: 'Region' },
                      { value: 'P', label: 'Province' },
                      { value: 'D', label: 'District' },
                      { value: 'M', label: 'Municipality' },
                      { value: 'F', label: 'Foreign Post' },
                      { value: 'B', label: 'Bureau' },
                    ]}
                    value={watch('areaType') || ''}
                    onChange={(val) => setValue('areaType', val)}
                    placeholder="Select type"
                  />
                </div>
                <div className="col-span-4">
                  <label className="saas-label">Level</label>
                  <Combobox
                    options={[
                      { value: 'K', label: 'Key' },
                      { value: 'T', label: 'Technical' },
                      { value: 'S', label: 'Support' },
                      { value: 'A', label: 'Administrative' },
                    ]}
                    value={watch('areaLevel') || ''}
                    onChange={(val) => setValue('areaLevel', val)}
                    placeholder="Select level"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="saas-modal-footer mt-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="saas-btn saas-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="saas-btn saas-btn-primary"
            >
              {isProcessing && <Loader className="animate-spin w-4 h-4" />}
              {mode === 'create' ? 'Create position' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlantillaFormModal;
