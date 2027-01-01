import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@/lib/zodResolver';
import { X, ChevronUp, ChevronDown, FileText, Loader, Sparkles, Clock, Loader2 } from 'lucide-react';
import { plantillaApi } from '@/api/plantillaApi';
import { employeeApi } from '@/api/employeeApi';
import { scheduleApi, ShiftTemplateData } from '@/api/scheduleApi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToastStore } from '@/stores';
import { UpdateEmployeeSchema, UpdateEmployeeInput } from '@/schemas/employeeSchema';
import { formatHour12 } from '@/components/Custom/CalendarComponents/shared/utils/eventUtils';
import Combobox from '@/components/Custom/Combobox';
import {
  ROLE_OPTIONS,
  EMPLOYMENT_STATUS_OPTIONS,
  APPOINTMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  CIVIL_STATUS_OPTIONS,
  BLOOD_TYPE_OPTIONS,
  NATIONALITY_OPTIONS,
  ELIGIBILITY_TYPE_OPTIONS
} from '@/constants/referenceData';

interface Department {
  id: number;
  name: string;
}

import { Position } from '@/api/plantillaApi';
import { EmployeeDetailed } from '@/types/employee';

interface EditEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee?: EmployeeDetailed;
  departments: Department[];
  onSuccess?: () => void;
}

interface CollapsibleSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ title, isOpen, onToggle, children }) => (
  <div className="border border-zinc-200 rounded-sm overflow-hidden bg-white">
    <button
      type="button"
      onClick={onToggle}
      className="w-full px-3.5 py-2.5 bg-zinc-50 flex items-center justify-between text-left hover:bg-zinc-100/80 transition-colors"
    >
      <span className="text-sm font-semibold text-zinc-900">{title}</span>
      {isOpen ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
    </button>
    <div className={`transition-all duration-200 ease-in-out overflow-hidden ${isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
      <div className="p-3.5 space-y-3 bg-white border-t border-zinc-200">{children}</div>
    </div>
  </div>
);

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({
  isOpen,
  onClose,
  employee,
  departments,
  onSuccess
}) => {
  const [openSections, setOpenSections] = useState({
    personal: false,
    government: false,
    eligibility: false,
    socialMedia: false,
    employment: true,
    schedule: true
  });
  const [vacantPositions, setVacantPositions] = useState<Position[]>([]);
  const [templates, setTemplates] = useState<ShiftTemplateData[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<UpdateEmployeeInput>({
    resolver: zodResolver(UpdateEmployeeSchema),
    defaultValues: {}
  });

  const updateMutation = useMutation({
    mutationFn: async (data: UpdateEmployeeInput) => {
        if (!employee?.id) throw new Error("No employee ID");
        return await employeeApi.updateEmployee(employee.id, data);
    },
    onSuccess: (res) => {
        if (res.success) {
            showToast('Employee updated successfully', 'success');
            queryClient.invalidateQueries({ queryKey: ['employees'] });
            queryClient.invalidateQueries({ queryKey: ['employee', employee?.id] });
            if (onSuccess) onSuccess();
            onClose();
        } else {
            showToast(res.message || 'Failed to update employee', 'error');
        }
    },
    onError: (error: Error | { response?: { data?: { message?: string } } }) => {
        const err = error as { response?: { data?: { message?: string } }; message?: string };
        console.error('Failed to update employee', err);
        showToast(err.response?.data?.message || err.message || 'Failed to update employee', 'error');
    }
  });

  useEffect(() => {
    if (isOpen && employee) {
      loadPlantillaOptions();
      fetchTemplates();
      // Reset form with employee data
      reset({
        firstName: employee.firstName || '',
        lastName: employee.lastName || '',
        email: employee.email || '',
        department: employee.department || '',
        role: (employee.role as "Administrator" | "Human Resource" | "Employee") || 'Employee',
        employmentStatus: employee.employmentStatus || 'Active',
        itemNumber: employee.itemNumber || '',
        positionTitle: employee.positionTitle || employee.jobTitle || '',
        salaryGrade: employee.salaryGrade ? Number(employee.salaryGrade) : undefined,
        stepIncrement: employee.stepIncrement ? Number(employee.stepIncrement) : 1,
        appointmentType: employee.appointmentType || '',
        station: employee.station || '',
        birthDate: employee.birthDate ? new Date(employee.birthDate).toISOString().split('T')[0] : null,
        gender: employee.gender || '',
        civilStatus: employee.civilStatus || '',
        nationality: employee.nationality || 'Filipino',
        phoneNumber: employee.phoneNumber || '',
        permanentAddress: employee.permanentAddress || '',
        gsisNumber: employee.gsisNumber || '',
        philhealthNumber: employee.philhealthNumber || '',
        pagibigNumber: employee.pagibigNumber || '',
        tinNumber: employee.tinNumber || '',
        address: employee.address || '',
        // Plantilla-required eligibility fields
        eligibilityType: employee.eligibilityType || '',
        eligibilityNumber: employee.eligibilityNumber || '',
        eligibilityDate: employee.eligibilityDate ? new Date(employee.eligibilityDate).toISOString().split('T')[0] : null,
        educationalBackground: employee.educationalBackground || '',
        yearsOfExperience: employee.yearsOfExperience ? Number(employee.yearsOfExperience) : 0,
        // Schedule fields
        startTime: employee.startTime || '',
        endTime: employee.endTime || '',
        // IDs
        departmentId: employee.departmentId,
        positionId: employee.positionId
      });
    }
  }, [isOpen, employee, reset]); 

  const loadPlantillaOptions = async () => {
    try {
      const res = await plantillaApi.getPositions({ isVacant: true });
      let positions: Position[] = res.data.success ? res.data.positions : [];
      if (employee?.itemNumber) {
          const currentPos: Position = {
              id: 0,
              itemNumber: employee.itemNumber,
              positionTitle: employee.positionTitle || '',
              salaryGrade: Number(employee.salaryGrade || 0), // number
              stepIncrement: employee.stepIncrement || 1,
              department: employee.department || '',
              isVacant: false
          };
         // Add current position if not in list
         if (!positions.find(p => p.itemNumber === employee.itemNumber)) {
             positions = [currentPos, ...positions];
         }
      }
      setVacantPositions(positions);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const response = await scheduleApi.getShiftTemplates();
      if (response.success) {
        setTemplates(response.templates || []);
      }
    } catch (err) {
      console.error('Failed to fetch shift templates:', err);
    } finally {
      setLoadingTemplates(false);
    }
  };

  const handleTemplateChange = (templateId: string) => {
    if (!templateId) return;
    const template = templates.find(t => String(t.id) === templateId);
    if (template) {
      // Input type="time" expects HH:mm or HH:mm:ss
      setValue('startTime', template.startTime, { shouldValidate: true });
      setValue('endTime', template.endTime, { shouldValidate: true });
    }
  };

  const handlePlantillaChange = (itemNo: string) => {
    setValue('itemNumber', itemNo);
    if (itemNo) {
      const position = vacantPositions.find(p => p.itemNumber === itemNo);
      if (position) {
        setValue('positionTitle', position.positionTitle);
        setValue('positionId', position.id);
        setValue('salaryGrade', Number(position.salaryGrade));
        setValue('stepIncrement', position.stepIncrement || 1);
        if (position.department) {
             setValue('department', position.department);
             const dept = departments.find(d => d.name === position.department);
             if (dept) setValue('departmentId', dept.id);
        }
      }
    } else {
        setValue('positionId', null);
    }
  };

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };
  
  if (!isOpen || !employee) return null;

  const handleFormSubmit = (data: UpdateEmployeeInput) => {
      updateMutation.mutate(data);
  };

  return (
    <div className="saas-modal-backdrop overflow-y-auto">
      <div className="saas-modal max-w-xl my-8 flex flex-col max-h-[90vh]" role="dialog" aria-modal="true" aria-labelledby="edit-employee-modal-title">
        <div className="saas-modal-header">
          <div>
            <h2 id="edit-employee-modal-title" className="text-base font-semibold text-zinc-950">Update employee</h2>
            <p className="text-xs text-zinc-600 mt-0.5 saas-cell-mono">ID: {employee.employeeId || 'N/A'}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="saas-modal-body space-y-4 max-h-[70vh] bg-zinc-50/40">

          {/* Core Identity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="saas-label">First name</label>
              <input
                {...register('firstName')}
                className="saas-input"
              />
            </div>
            <div>
              <label className="saas-label">Last name</label>
              <input
                {...register('lastName')}
                className="saas-input"
              />
            </div>
          </div>

          <div>
            <label className="saas-label">Email address</label>
            <input
              type="email"
              {...register('email')}
              className="saas-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="saas-label">System role</label>
              <Combobox
                options={ROLE_OPTIONS}
                value={watch('role')}
                onChange={(val) => setValue('role', val as UpdateEmployeeInput['role'])}
                placeholder="Select role..."
              />
            </div>
            <div>
              <label className="saas-label">Work status</label>
              <Combobox
                options={EMPLOYMENT_STATUS_OPTIONS}
                value={watch('employmentStatus')}
                onChange={(val) => setValue('employmentStatus', val)}
                placeholder="Select status..."
              />
            </div>
          </div>

          {/* Work Schedule */}
          <CollapsibleSection title="Work schedule and shifts" isOpen={openSections.schedule} onToggle={() => toggleSection('schedule')}>
            <div className="bg-emerald-50/60 p-3 rounded-sm border border-emerald-200">
              <div className="flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
                <p className="text-xs font-semibold text-emerald-900">Quick shift template</p>
              </div>
              <div className="relative">
                <Combobox
                  options={templates.map(temp => ({
                    value: String(temp.id),
                    label: `${temp.name} (${temp.startTime.substring(0, 5)} - ${temp.endTime.substring(0, 5)})`
                  }))}
                  value=""
                  onChange={handleTemplateChange}
                  disabled={loadingTemplates}
                  placeholder={loadingTemplates ? 'Loading templates...' : 'Select a shift template...'}
                />
                {loadingTemplates && (
                  <div className="absolute right-8 top-1/2 -translate-y-1/2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700" />
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="saas-label flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-zinc-500" /> Shift start
                </label>
                <input
                  type="time"
                  step="1"
                  {...register('startTime')}
                  className="saas-input saas-cell-mono"
                />
              </div>
              <div>
                <label className="saas-label flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-zinc-500" /> Shift end
                </label>
                <input
                  type="time"
                  step="1"
                  {...register('endTime')}
                  className="saas-input saas-cell-mono"
                />
              </div>
            </div>
            <p className="text-xs text-zinc-600">Setting the shift here defines the employee's default daily work hours for attendance tracking.</p>
          </CollapsibleSection>

          {/* Employment Linkage */}
          <CollapsibleSection title="Employment and plantilla" isOpen={openSections.employment} onToggle={() => toggleSection('employment')}>
            <div className="bg-amber-50/70 p-3 rounded-sm border border-amber-200">
              <p className="text-xs font-semibold text-amber-900 mb-1.5">Plantilla item</p>
              <Combobox
                options={vacantPositions.map(pos => ({
                  value: pos.itemNumber,
                  label: `${pos.itemNumber} - ${pos.positionTitle} (SG ${pos.salaryGrade})`
                }))}
                value={watch('itemNumber') || ''}
                onChange={handlePlantillaChange}
                placeholder="Not linked to plantilla"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="saas-label">Department</label>
                <Combobox
                  options={departments.map(dept => ({ value: dept.name, label: dept.name }))}
                  value={watch('department')}
                  onChange={(val) => {
                    setValue('department', val);
                    const d = departments.find(dep => dep.name === val);
                    if (d) setValue('departmentId', d.id);
                  }}
                  placeholder="Select department..."
                />
              </div>
              <div>
                <label className="saas-label">Position title</label>
                <input {...register('positionTitle')} className="saas-input" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="saas-label">Salary grade</label>
                <input type="number" {...register('salaryGrade', { valueAsNumber: true })} className="saas-input tabular-nums" />
              </div>
              <div>
                <label className="saas-label">Step</label>
                <input type="number" {...register('stepIncrement', { valueAsNumber: true })} className="saas-input tabular-nums" />
              </div>
              <div>
                <label className="saas-label">Type</label>
                <Combobox
                  options={APPOINTMENT_TYPE_OPTIONS}
                  value={watch('appointmentType')}
                  onChange={(val) => setValue('appointmentType', val)}
                  placeholder="Select type..."
                />
              </div>
            </div>
          </CollapsibleSection>

          {/* Personal Info */}
          <CollapsibleSection title="Personal details" isOpen={openSections.personal} onToggle={() => toggleSection('personal')}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="saas-label">Birth date</label>
                <input type="date" {...register('birthDate')} className="saas-input" />
              </div>
              <div>
                <label className="saas-label">Sex</label>
                <Combobox
                  options={GENDER_OPTIONS}
                  value={watch('gender')}
                  onChange={(val) => setValue('gender', val)}
                  placeholder="Select sex..."
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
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
                <Combobox
                  options={NATIONALITY_OPTIONS}
                  value={watch('nationality')}
                  onChange={(val) => setValue('nationality', val)}
                  placeholder="Select nationality..."
                />
              </div>
            </div>
            <div>
              <label className="saas-label">Mobile number</label>
              <input {...register('phoneNumber')} className="saas-input tabular-nums" placeholder="09xx-xxx-xxxx" />
            </div>
            <div>
              <label className="saas-label">Address</label>
              <textarea {...register('address')} rows={2} className="saas-input resize-none" />
            </div>
          </CollapsibleSection>

          {/* Eligibility */}
          <CollapsibleSection title="Eligibility and education" isOpen={openSections.eligibility} onToggle={() => toggleSection('eligibility')}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="saas-label">Eligibility type</label>
                <Combobox
                  options={ELIGIBILITY_TYPE_OPTIONS}
                  value={watch('eligibilityType')}
                  onChange={(val) => setValue('eligibilityType', val)}
                  placeholder="Select type..."
                />
              </div>
              <div>
                <label className="saas-label">License or registration no.</label>
                <input {...register('eligibilityNumber')} className="saas-input saas-cell-mono" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="saas-label">Eligibility date</label>
                <input type="date" {...register('eligibilityDate')} className="saas-input" />
              </div>
              <div>
                <label className="saas-label">Experience (years)</label>
                <input type="number" {...register('yearsOfExperience', { valueAsNumber: true })} className="saas-input tabular-nums" />
              </div>
            </div>
            <div>
              <label className="saas-label">Highest education</label>
              <input {...register('educationalBackground')} className="saas-input" placeholder="e.g. Master of Arts in Public Admin" />
            </div>
          </CollapsibleSection>

          {/* Gov't IDs */}
          <CollapsibleSection title="Government identification" isOpen={openSections.government} onToggle={() => toggleSection('government')}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="saas-label">GSIS BP no.</label>
                <input {...register('gsisNumber')} className="saas-input saas-cell-mono" />
              </div>
              <div>
                <label className="saas-label">PhilHealth no.</label>
                <input {...register('philhealthNumber')} className="saas-input saas-cell-mono" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="saas-label">Pag-IBIG no.</label>
                <input {...register('pagibigNumber')} className="saas-input saas-cell-mono" />
              </div>
              <div>
                <label className="saas-label">TIN no.</label>
                <input {...register('tinNumber')} className="saas-input saas-cell-mono" />
              </div>
            </div>
          </CollapsibleSection>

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
            disabled={updateMutation.isPending}
            className="saas-btn saas-btn-primary"
          >
            {updateMutation.isPending && <Loader className="animate-spin w-4 h-4" />}
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditEmployeeModal;
