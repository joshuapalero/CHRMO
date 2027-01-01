import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@/lib/zodResolver';
import { X, User, Briefcase, Mail, Phone, Calendar, Shield, CreditCard, MapPin, Building, FileText, Loader } from 'lucide-react';
import { employeeApi } from '@/api/employeeApi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToastStore } from '@/stores';
import { CreateEmployeeSchema, CreateEmployeeInput } from '@/schemas/employeeSchema';
import { ApiError } from '@/types';
import Combobox from '@/components/Custom/Combobox';
import {
  ROLE_OPTIONS,
  APPOINTMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  CIVIL_STATUS_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS
} from '@/constants/referenceData';

interface Department {
  id: number;
  name: string;
}

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  departments: Department[];
  onSuccess?: () => void;
}

interface TabItem {
  id: string;
  label: string;
}

const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isOpen,
  onClose,
  departments,
  onSuccess
}) => {
  const [activeTab, setActiveTab] = useState('basic');
  
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const { register, handleSubmit, formState: { errors }, setValue, reset, watch } = useForm<CreateEmployeeInput>({
    resolver: zodResolver(CreateEmployeeSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      department: '',
      role: 'Employee',
      stepIncrement: 1,
      nationality: 'Filipino',
      employmentStatus: 'Active',
      employmentType: 'Probationary',
      isRegular: false,
      departmentId: null
    }
  });

  const addEmployeeMutation = useMutation({
    mutationFn: async (data: CreateEmployeeInput) => {
        return await employeeApi.addEmployee(data);
    },
    onSuccess: (res) => {
        if (res.success) {
            showToast('Employee added successfully', 'success');
            queryClient.invalidateQueries({ queryKey: ['employees'] });
            reset();
            onClose();
            if (onSuccess) onSuccess();
        } else {
            showToast(res.message || 'Failed to add employee', 'error');
        }
    },
    onError: (error: unknown) => {
        const err = error as ApiError;
        console.error('Failed to add employee', err);
        showToast(err.response?.data?.message || err.message || 'Failed to add employee', 'error');
    }
  });

  useEffect(() => {
    if (isOpen) {
      reset(); // Reset form when opening
    }
  }, [isOpen, reset]);

  if (!isOpen) return null;

  const tabs: TabItem[] = [
    { id: 'basic', label: 'Basic Info' },
    { id: 'personal', label: 'Personal' },
    { id: 'government', label: 'Gov\'t IDs' },
    { id: 'employment', label: 'Employment' }
  ];

  const handleFormSubmit = (data: CreateEmployeeInput) => {
    addEmployeeMutation.mutate(data);
  };

  return (
    <div className="saas-modal-backdrop overflow-y-auto">
      <div className="saas-modal max-w-lg my-8 flex flex-col max-h-[90vh]" role="dialog" aria-modal="true" aria-labelledby="add-employee-modal-title">
        <div className="saas-modal-header">
          <h2 id="add-employee-modal-title" className="text-base font-semibold text-zinc-950">Add new employee</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex border-b border-zinc-200 bg-zinc-50 px-3">
          {tabs.map(tab => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-3 py-2.5 text-sm transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'text-emerald-800 border-emerald-700 font-semibold'
                  : 'text-zinc-600 border-transparent hover:text-zinc-950 font-medium'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="saas-modal-body space-y-4 max-h-[60vh]">

          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-zinc-500" /> First name *
                  </label>
                  <input
                    {...register('firstName')}
                    className={`saas-input ${errors.firstName ? 'border-red-600' : ''}`}
                    placeholder="e.g. Juan"
                  />
                  {errors.firstName && <p className="text-red-600 text-xs mt-1">{errors.firstName.message}</p>}
                </div>
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-zinc-500" /> Last name *
                  </label>
                  <input
                    {...register('lastName')}
                    className={`saas-input ${errors.lastName ? 'border-red-600' : ''}`}
                    placeholder="e.g. Dela Cruz"
                  />
                  {errors.lastName && <p className="text-red-600 text-xs mt-1">{errors.lastName.message}</p>}
                </div>
              </div>

              <div>
                <label className="saas-label flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-zinc-500" /> Email address *
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className={`saas-input ${errors.email ? 'border-red-600' : ''}`}
                  placeholder="juan@example.com"
                />
                {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="saas-label flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-zinc-500" /> System role *
                </label>
                <Combobox
                  options={ROLE_OPTIONS}
                  value={watch('role')}
                  onChange={(val) => setValue('role', val as CreateEmployeeInput['role'])}
                  placeholder="Select role..."
                />
              </div>

              <div className="bg-emerald-50/70 p-3 rounded-sm border border-emerald-200">
                <p className="text-xs font-semibold text-emerald-900 mb-0.5">Security note</p>
                <p className="text-xs text-emerald-800 leading-relaxed">A default password will be generated. The employee must change it upon first login.</p>
              </div>
            </>
          )}

          {/* Personal Info Tab */}
          {activeTab === 'personal' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-500" /> Birth date
                  </label>
                  <input
                    type="date"
                    {...register('birthDate')}
                    className="saas-input"
                  />
                </div>
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-zinc-500" /> Sex
                  </label>
                  <Combobox
                    options={GENDER_OPTIONS}
                    value={watch('gender')}
                    onChange={(val) => setValue('gender', val)}
                    placeholder="Select sex..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label">Civil status</label>
                  <Combobox
                    options={CIVIL_STATUS_OPTIONS}
                    value={watch('civilStatus')}
                    onChange={(val) => setValue('civilStatus', val)}
                    placeholder="Select status..."
                  />
                </div>
                <div>
                  <label className="saas-label">Nationality</label>
                  <input
                    {...register('nationality')}
                    className="saas-input"
                  />
                </div>
              </div>

              <div>
                <label className="saas-label flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-zinc-500" /> Mobile number
                </label>
                <input
                  {...register('phoneNumber')}
                  className="saas-input tabular-nums"
                  placeholder="09xx-xxx-xxxx"
                />
              </div>

              <div>
                <label className="saas-label flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500" /> Current address
                </label>
                <textarea
                  {...register('address')}
                  rows={2}
                  className="saas-input resize-none"
                />
              </div>
            </>
          )}

          {/* Gov't IDs Tab */}
          {activeTab === 'government' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-zinc-500" /> PhilHealth no.
                  </label>
                  <input
                    {...register('philhealthNumber')}
                    className="saas-input saas-cell-mono"
                  />
                </div>
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-zinc-500" /> Pag-IBIG no.
                  </label>
                  <input
                    {...register('pagibigNumber')}
                    className="saas-input saas-cell-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-zinc-500" /> TIN no.
                  </label>
                  <input
                    {...register('tinNumber')}
                    className="saas-input saas-cell-mono"
                  />
                </div>
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-zinc-500" /> GSIS BP no.
                  </label>
                  <input
                    {...register('gsisNumber')}
                    className="saas-input saas-cell-mono"
                  />
                </div>
              </div>
            </>
          )}

          {/* Employment Tab */}
          {activeTab === 'employment' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-zinc-500" /> Department *
                  </label>
                  <Combobox
                    options={departments.map(dept => ({ value: dept.name, label: dept.name }))}
                    value={watch('department')}
                    onChange={(val) => {
                      setValue('department', val);
                      const d = departments.find(dep => dep.name === val);
                      if (d) setValue('departmentId', d.id);
                    }}
                    placeholder="Select department..."
                    error={!!errors.department}
                  />
                </div>
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-zinc-500" /> Position title
                  </label>
                  <input
                    {...register('positionTitle')}
                    className="saas-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label">Appointment type</label>
                  <Combobox
                    options={APPOINTMENT_TYPE_OPTIONS}
                    value={watch('appointmentType')}
                    onChange={(val) => setValue('appointmentType', val)}
                    placeholder="Select type..."
                  />
                </div>
                <div>
                  <label className="saas-label">Employment type</label>
                  <Combobox
                    options={EMPLOYMENT_TYPE_OPTIONS}
                    value={watch('employmentType')}
                    onChange={(val) => setValue('employmentType', val as CreateEmployeeInput['employmentType'])}
                    placeholder="Select type..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-500" /> Date hired
                  </label>
                  <input
                    type="date"
                    {...register('dateHired')}
                    className="saas-input"
                  />
                </div>
                <div>
                  <label className="saas-label flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-zinc-500" /> Employee ID
                  </label>
                  <input
                    {...register('employeeId')}
                    className="saas-input saas-cell-mono"
                    placeholder="Leave blank for auto"
                  />
                </div>
              </div>
            </>
          )}

        </form>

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
            onClick={handleSubmit(handleFormSubmit)}
            disabled={addEmployeeMutation.isPending}
            className="saas-btn saas-btn-primary"
          >
            {addEmployeeMutation.isPending && <Loader className="animate-spin w-4 h-4" />}
            Onboard member
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddEmployeeModal;
