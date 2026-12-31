import { useState, FormEvent, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, CheckCircle } from "lucide-react";
import AuthLayout from "@/components/Custom/Auth/AuthLayout";
import { useAuthStore, useToastStore } from "@/stores";
import api from "@/api/axios";
import axios, { AxiosError } from "axios";
import OTPInput from "./OTPInput";
import { User, ApiError } from "@/types";
import { useVerify2FAMutation, useResend2FAMutation } from "@/hooks/useAuthQueries";

interface AuthData {
  requires2FA?: boolean;
  maskedEmail?: string;
  identifier?: string;
  token?: string;
  user?: User;
}

interface AuthPayload {
  success: boolean;
  data: AuthData;
  message?: string;
}

interface SetupPositionsResponse {
  positions: Array<{ id: number; positionTitle: string }>;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useToastStore((state) => state.showToast);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // 2FA state
  const [show2FA, setShow2FA] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [otpValue, setOtpValue] = useState("");

  const verify2FAMutation = useVerify2FAMutation();
  const resend2FAMutation = useResend2FAMutation();

  const [showSetupLink, setShowSetupLink] = useState(false);

  useEffect(() => {
    const checkSetup = async (): Promise<void> => {
      try {
        const res = await api.get<SetupPositionsResponse>("/auth/setup-positions");
        if (res.data.positions && res.data.positions.length > 0) {
          setShowSetupLink(true);
        }
      } catch (err: unknown) {
        // Fallback or log if needed, though link is permanent now
        console.error("Setup check failed", err);
      }
    };
    checkSetup();
  }, []);

  /**
   * 100% Client-Side Cleanup:
   * Wipes all persistent data before entering setup to prevent data leaks or state conflicts.
   */
  const handleSetupClick = (e: React.MouseEvent) => {
    // Prevent default Link behavior to handle cleanup first
    e.preventDefault();

    // 1. Clear Zustand Stores
    logout(); // Resets authStore

    // 2. Wipe Browser Storage
    localStorage.clear();
    sessionStorage.clear();

    // 3. Force redirect to setup
    navigate("/setup-portal");
  };



  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    
    // Validate
    setError(null);

    setLoading(true);

    try {
      const response = await api.post<AuthPayload>("/auth/login", { 
        identifier, 
        password,
        rememberMe 
      });
      
      const payload = response.data;
      const authData = payload.data;

      if (authData.requires2FA) {
        setMaskedEmail(authData.maskedEmail || "");
        setLoginIdentifier(authData.identifier || identifier);
        setShow2FA(true);
        showToast("Verification code sent to your email", "success");
      } else if (authData.user) {
        const user = authData.user;
        
        // Ensure persistence layer is synced
        localStorage.setItem('isLoggedIn', 'true');
        
        setUser(user);
        showToast("Login successful!", "success");
        
        const role = user.role?.toLowerCase();
        if (role === 'administrator' || role === 'human resource') {
          navigate("/admin-dashboard");
        } else {
          navigate("/employee-dashboard");
        }
      }
    } catch (err: unknown) {
      let message = "Invalid credentials";
      if (axios.isAxiosError(err)) {
          const axiosError = err as AxiosError<{ message?: string }>;
          message = axiosError.response?.data?.message || message;
      }
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handle2FASuccess = (user: User) => {
    setUser(user);
    showToast("Login successful!", "success");
    const role = user.role?.toLowerCase();
    if (role === 'administrator' || role === 'human resource') {
      navigate("/admin-dashboard");
    } else {
      navigate("/employee-dashboard");
    }
  };

  const labelClass = "block text-sm font-medium text-zinc-900 mb-1.5";
  const inputClass = "saas-input";
  const buttonClass = "saas-btn saas-btn-primary w-full h-11";

  if (show2FA) {
    return (
      <AuthLayout 
        title="Verification Required" 
        subtitle={`Enter the 6-digit code sent to ${maskedEmail}`}
      >
        <div className="space-y-6">
          <div className="flex justify-center">
            <div className="bg-emerald-50 p-3.5 rounded-full border border-emerald-200">
              <CheckCircle className="text-accent w-7 h-7" />
            </div>
          </div>
          
          <OTPInput 
            length={6}
            value={otpValue}
            onChange={(val) => {
              setOtpValue(val);
              if (val.length === 6) {
                verify2FAMutation.mutate({ identifier: loginIdentifier, otp: val }, {
                  onSuccess: (response: unknown) => {
                    const payload = response as AuthPayload;
                    const userData = payload.data.user;
                    if (userData) {
                        handle2FASuccess(userData);
                    }
                  },
                  onError: (err: unknown) => {
                    let message = "Invalid verification code";
                    if (axios.isAxiosError(err)) {
                        const axiosError = err as AxiosError<{ message?: string }>;
                        message = axiosError.response?.data?.message || message;
                    }
                    showToast(message, "error");
                  }
                });
              }
            }}
          />

          <div className="flex flex-col gap-3">
            <button
              onClick={() => verify2FAMutation.mutate({ identifier: loginIdentifier, otp: otpValue }, {
                onSuccess: (response: unknown) => {
                  const payload = response as AuthPayload;
                  const userData = payload.data.user;
                  if (userData) {
                      handle2FASuccess(userData);
                  }
                }
              })}
              disabled={verify2FAMutation.isPending || otpValue.length !== 6}
              className={buttonClass}
            >
              {verify2FAMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : "Verify Identity"}
            </button>

            <button
              onClick={() => resend2FAMutation.mutate({ identifier: loginIdentifier }, {
                onSuccess: () => showToast("New code sent!", "success")
              })}
              disabled={resend2FAMutation.isPending}
              className="text-sm font-medium text-accent hover:text-accent-hover disabled:opacity-50 transition-colors py-1"
            >
              {resend2FAMutation.isPending ? "Sending code..." : "Resend verification code"}
            </button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout 
      title="Employee Portal" 
      subtitle="Sign in to access your HR dashboard"
    >
      <div className="space-y-5">
        {error && (
          <div className="bg-red-50 text-red-700 px-3.5 py-2.5 rounded-[var(--radius-sm)] text-sm border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="login-identifier" className={labelClass}>Email or Employee ID</label>
            <input
              id="login-identifier"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
              }}
              className={inputClass}
              placeholder="name@agency.gov.ph"
              autoComplete="username"
              required
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="login-password" className="text-sm font-medium text-zinc-900">Password</label>
              <Link to="/forgot-password" className="text-sm font-medium text-accent hover:text-accent-hover">
                Forgot?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                }}
                className="saas-input pr-11"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900 p-1"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex items-center">
            <label htmlFor="remember-me" className="inline-flex items-center gap-2.5 cursor-pointer select-none py-1">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded-[3px] border-zinc-300 accent-emerald-700 cursor-pointer"
              />
              <span className="text-sm text-zinc-700">Keep me signed in</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={buttonClass}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="text-center pt-1">
          <Link 
            to="/setup-portal" 
            onClick={handleSetupClick}
            className={`text-sm font-medium transition-colors ${
              showSetupLink ? 'text-zinc-700 hover:text-zinc-950 underline underline-offset-4' : 'text-zinc-600 hover:text-zinc-950 underline underline-offset-4'
            }`}
          >
            Initialize portal
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Login;
