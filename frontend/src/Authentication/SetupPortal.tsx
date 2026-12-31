import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldAlert, Loader2, ArrowRight, ArrowLeft } from "lucide-react";
import AuthLayout from "@components/Custom/Auth/AuthLayout";
import { toast } from "react-hot-toast";
import api from "@/api/axios";
import { useAuthStore } from "@/stores";
import { ApiError } from "@/types";
import axios, { AxiosError } from "axios";
import { useEmailUniquenessQuery } from "@/hooks/useCommonQueries";
import { useDebounce } from "@/hooks/useDebounce"; // Ensure this hook exists or use primitive
import Combobox from "@/components/Custom/Combobox";

import EmailVerificationModal from "./EmailVerificationModal";

interface SetupPosition {
  id: number;
  positionTitle: string;
  itemNumber: string;
  salaryGrade: number;
  isVacant: boolean;
}

interface SetupPositionsResponse {
  success: boolean;
  departmentId: number;
  positions: SetupPosition[];
  reservedId: string;
  appointmentTypes: string[];
  dutyTypes: string[];
  roles: string[];
}

export default function SetupPortal() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    suffix: "",
    email: "",
    password: "",
    positionId: "",
    role: "Administrator",
    dutyType: "Standard",
    appointmentType: "Permanent",
  });

  const [departmentId, setDepartmentId] = useState<number | null>(null);
  const [positions, setPositions] = useState<SetupPosition[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [dutyTypes, setDutyTypes] = useState<string[]>([]);
  const [appointmentTypes, setAppointmentTypes] = useState<string[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");

  // Email Uniqueness Check
  const debouncedEmail = useDebounce(formData.email, 500);
  const { data: emailUniqueness } = useEmailUniquenessQuery(
    debouncedEmail, 
    debouncedEmail.length > 5 && !loading
  );
  const isEmailTaken = emailUniqueness?.isUnique === false;

  useEffect(() => {
    const fetchHRDepartmentAndPositions = async () => {
      try {
        setVerifying(true);
        
        // 100% Cleanup: Wiping any old user session data before starting Setup
        logout();
        localStorage.clear();
        sessionStorage.clear();

        const res = await api.get<SetupPositionsResponse>("/auth/setup-positions");
        setPositions(res.data.positions);
        setDepartmentId(res.data.departmentId);
        setRoles(res.data.roles || ["Administrator", "Human Resource"]);
        setDutyTypes(res.data.dutyTypes || ["Standard", "Irregular"]);
        setAppointmentTypes(res.data.appointmentTypes || ["Permanent", "Contractual", "Casual", "Job Order", "Coterminous", "Temporary", "Contract of Service", "JO", "COS"]);
      } catch (err) {
        let message = "Setup portal is not available.";
        if (axios.isAxiosError(err)) {
          const axiosError = err as AxiosError<{ message?: string }>;
          message = axiosError.response?.data?.message || message;
        }
        toast.error(message);
        navigate("/login");
      } finally {
        setVerifying(false);
      }
    };
    fetchHRDepartmentAndPositions();
  }, [navigate, logout]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // 100% Zero-Validation: Mandatory fields check removed

    try {
      setLoading(true);
      const res = await api.post<{ success: boolean; message?: string; data?: { autoVerified?: boolean } }>("/auth/setup-portal", {
        ...formData,
        departmentId: departmentId
      });

      if (res.data.success) {
        if (res.data.data?.autoVerified) {
          toast.success(res.data.message || "Account created! You can now log in.");
          navigate("/login");
        } else {
          toast.success(res.data.message || "Account created! Please check your email.");
          setVerificationEmail(formData.email);
          setIsVerifyModalOpen(true);
        }
      }
    } catch (err) {
      let message = "Failed to initialize account.";
      if (axios.isAxiosError(err)) {
        const axiosError = err as AxiosError<{ message?: string }>;
        message = axiosError.response?.data?.message || message;
      }
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!positions || positions.length === 0) {
    return (
      <AuthLayout title="Initialization Complete" maxWidth="max-w-md">
        <div className="text-center py-6">
          <div className="mx-auto w-14 h-14 bg-gray-50 rounded-full flex items-center justify-center mb-5 border border-gray-100">
            <ShieldAlert className="w-7 h-7 text-gray-400" />
          </div>
          <p className="text-sm text-gray-500 mb-6 px-4 leading-relaxed">
            The initial administrative access has already been established.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="saas-btn saas-btn-primary w-full h-11"
          >
            Go to Sign In
          </button>
        </div>
      </AuthLayout>
    );
  }

  const labelClass = "block text-sm font-medium text-zinc-900 mb-1.5";
  const inputClass = "saas-input";

  return (
    <AuthLayout 
      title="System Initialization" 
      subtitle="Complete the initial portal setup"
      maxWidth="max-w-xl"
    >
      <div className="flex justify-start mb-4">
        <button 
          onClick={() => navigate("/login")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to sign in
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Row 1: Role & Position */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Administrative Role</label>
            <Combobox
              options={roles.map(r => ({ value: r, label: r }))}
              value={formData.role}
              onChange={(val) => setFormData({ ...formData, role: val })}
              placeholder="Select role"
              buttonClassName="bg-white border-zinc-300 !h-11 px-3.5 text-[15px] font-normal text-zinc-950 rounded-[var(--radius-sm)]"
              className="w-full"
            />
          </div>
          <div>
            <label className={labelClass}>Official Position</label>
            <Combobox
              options={positions.map(pos => ({ value: String(pos.id), label: pos.positionTitle }))}
              value={formData.positionId}
              onChange={(val) => setFormData({ ...formData, positionId: val })}
              placeholder="Select position"
              buttonClassName="bg-white border-zinc-300 !h-11 px-3.5 text-[15px] font-normal text-zinc-950 rounded-[var(--radius-sm)]"
              className="w-full"
            />
          </div>
        </div>

        {/* Row 2: Duty & Appointment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Duty Status</label>
            <Combobox
              options={dutyTypes.map(d => ({ value: d, label: d }))}
              value={formData.dutyType}
              onChange={(val) => setFormData({ ...formData, dutyType: val })}
              placeholder="Select duty"
              buttonClassName="bg-white border-zinc-300 !h-11 px-3.5 text-[15px] font-normal text-zinc-950 rounded-[var(--radius-sm)]"
              className="w-full"
            />
          </div>
          <div>
            <label className={labelClass}>Appointment Type</label>
            <Combobox
              options={appointmentTypes.map(a => ({ value: a, label: a }))}
              value={formData.appointmentType}
              onChange={(val) => setFormData({ ...formData, appointmentType: val })}
              placeholder="Select appointment"
              buttonClassName="bg-white border-zinc-300 !h-11 px-3.5 text-[15px] font-normal text-zinc-950 rounded-[var(--radius-sm)]"
              className="w-full"
            />
          </div>
        </div>

        <div className="h-px bg-[var(--zed-border-subtle)] my-2" />

        {/* Row 3: Names */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Last Name</label>
            <input name="lastName" placeholder="Dela Cruz" value={formData.lastName} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>First Name</label>
            <input name="firstName" placeholder="Juan" value={formData.firstName} onChange={handleChange} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Middle Name</label>
            <input name="middleName" placeholder="Optional" value={formData.middleName} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Suffix (Optional)</label>
            <input name="suffix" placeholder="Jr., III, etc." value={formData.suffix} onChange={handleChange} className={inputClass} />
          </div>
        </div>

        {/* Row 4: Credentials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`${labelClass} ${isEmailTaken ? 'text-red-700' : ''}`}>
              Official Email {isEmailTaken && <span className="ml-1">(Already exists)</span>}
            </label>
            <input
              name="email"
              type="email"
              placeholder="name@gov.ph"
              value={formData.email}
              onChange={handleChange}
              className={`${inputClass} ${isEmailTaken ? '!border-red-500' : ''}`}
            />
          </div>
          <div>
            <label className={labelClass}>Initial Password</label>
            <input name="password" type="password" placeholder="Enter password" value={formData.password} onChange={handleChange} className={inputClass} />
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="saas-btn saas-btn-primary w-full h-11"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : (
              <>
                Initialize system
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </form>
      <EmailVerificationModal 
        isOpen={isVerifyModalOpen}
        email={verificationEmail}
        redirectToLogin={true}
        onSuccess={() => {
          setIsVerifyModalOpen(false);
          navigate("/login");
        }}
      />
    </AuthLayout>
  );
}
