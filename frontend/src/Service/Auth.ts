import api from '@/api/axios';
import { 
  LoginInput, 
  RegisterInput, 
  VerifyOTPInput, 
  EmailVerifyInput, 
  ResendOTPInput, 
  ForgotPasswordInput, 
  ResetPasswordInput,
  RegisterResponse 
} from '@/schemas/authSchema';
import { AxiosResponse } from 'axios';
import { User } from '@/types';

// Define response types if needed, or use generic any for data for now, 
// but inputs are strictly typed.

// Using partial for flexibility if schema is too strict for partial updates,
// but for Auth actions, strict schema is best.

export const findHiredApplicant = async (firstName: string, lastName: string) => {
  const response = await api.get(`/auth/find-hired-applicant`, {
    params: { firstName, lastName }
  });
  return response.data;
};

export const checkEmailUniqueness = async (email: string, applicantId?: string | number) => {
  const response = await api.get(`/auth/check-email`, {
    params: { email, applicantId }
  });
  return response.data;
};

export const register = (data: RegisterInput | FormData, mode?: string): Promise<AxiosResponse<RegisterResponse>> => 
  api.post<RegisterResponse>(`/auth/register${mode ? `?mode=${mode}` : ""}`, data);

export const login = (data: LoginInput) => api.post("/auth/login", data);

export const googleLogin = (credential: string) => api.post("/auth/google-login", { credential });

export const logout = () => api.post("/auth/logout");

export const resendVerification = async (data: ResendOTPInput | { email: string }) => {
  // Supports both object with identifier or simple email object for backward compat if needed
  // Using ResendOTPInput is preferred: { identifier: string }
  // Endpoint expects: { identifier } or { email }
  const payload = 'email' in data ? data : { identifier: data.identifier }; 
  const response = await api.post("/auth/resend-verification", payload);
  return response.data;
};

export const forgotPassword = async (data: ForgotPasswordInput) => {
  const response = await api.post("/auth/forgot-password", data);
  return response.data;
};

export const resetPassword = async (data: ResetPasswordInput) => {
  const response = await api.post("/auth/reset-password", data);
  return response.data;
};

export const getCurrentUser = async (): Promise<User> => {
    const response = await api.get<{ success: boolean; data: { user: User } }>("/auth/me");
    return response.data.data.user;
};

export const enableTwoFactor = async () => {
    const response = await api.post("/auth/2fa/enable");
    return response.data;
};

export const disableTwoFactor = async () => {
    const response = await api.post("/auth/2fa/disable");
    return response.data;
};

export const verifyTwoFactorOTP = async (data: VerifyOTPInput) => {
    const response = await api.post("/auth/2fa/verify", data);
    return response.data;
};

export const resendTwoFactorOTP = async (data: ResendOTPInput) => {
    const response = await api.post("/auth/2fa/resend", data);
    return response.data;
};

export const updateProfile = async (formData: FormData, id?: number | string) => {
    const targetId = id ?? formData.get('id');
    const url = targetId ? `/auth/profile/${targetId}` : '/auth/profile';
    const response = await api.put(url, formData, {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

export const verifyRegistrationOTP = async (data: EmailVerifyInput): Promise<AxiosResponse<{ success: boolean; message: string; data: User }>> => {
    const response = await api.post<{ success: boolean; message: string; data: User }>("/auth/verify-otp", data);
    return response;
};

export const setupPortal = async (data: Record<string, unknown>) => {
    const response = await api.post("/auth/setup-portal", data);
    return response.data;
};

export const requestDownloadToken = async (): Promise<string | null> => {
    try {
        const response = await api.get<{ success: boolean; token: string }>("/auth/download-token");
        return response.data.token;
    } catch (err) {
        console.error('Failed to get download token:', err);
        return null;
    }
};

export default api;
