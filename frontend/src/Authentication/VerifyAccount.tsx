import { useState, useEffect, FormEvent } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { ShieldCheck, Loader2, ArrowRight } from "lucide-react";
import AuthLayout from "@components/Custom/Auth/AuthLayout";
import OTPInput from "./OTPInput";
import { verifyRegistrationOTP, resendVerification } from "@/Service/Auth";
import axios from "axios";
import { useAuth } from "@/hooks/useAuth";

interface LocationState {
  email?: string;
}

export default function VerifyAccount() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [verifiedData, setVerifiedData] = useState<{ email: string; employeeId: string; fullName: string } | null>(null);

  useEffect(() => {
    // Get email from navigation state or URL param
    const state = location.state as LocationState;
    const stateEmail = state?.email;
    const searchParams = new URLSearchParams(location.search);
    const urlEmail = searchParams.get('email');

    if (stateEmail) setEmail(stateEmail);
    else if (urlEmail) setEmail(urlEmail!);
    else {
        navigate("/login", { replace: true });
    }
  }, [location, navigate]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
        setError("Please enter a valid 6-digit code.");
        return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
        const response = await verifyRegistrationOTP({ email, otp });
        const user = response.data.data;
        
        setSuccess("Account verified successfully!");
        setVerifiedData({
            email: email,
            employeeId: user?.employeeId || "Pending",
            fullName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
        });

    } catch (err: unknown) {
        console.error("Verification error:", err);
        const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
        setError(msg || "Verification failed. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  const handleResend = async () => {
      if (resendTimer > 0) return;
      
      try {
          await resendVerification({ email });
          setResendTimer(60);
          setSuccess("Verification code sent to your email.");
          setError("");
      } catch (err) {
          setError("Failed to resend code. Please try again.");
      }
  };

  if (verifiedData) {
    return (
      <AuthLayout title="Registration Complete">
        <div className="space-y-6 text-center">
          <div className="mx-auto w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-200">
            <ShieldCheck className="h-7 w-7 text-accent" />
          </div>
          
          <div className="space-y-1.5">
            <h3 className="text-xl font-semibold text-zinc-950">You're all set</h3>
            <p className="text-sm text-zinc-600 leading-relaxed">Your account has been successfully verified and activated.</p>
          </div>

          <div className="bg-[var(--zed-bg-surface)] rounded-[var(--radius-sm)] p-5 border border-[var(--zed-border-light)] space-y-3 text-left">
            <div className="flex justify-between items-center border-b border-[var(--zed-border-subtle)] pb-2.5">
              <span className="text-xs font-medium text-zinc-600">Employee ID</span>
              <span className="text-sm font-semibold text-zinc-950 font-mono tabular-nums">{verifiedData.employeeId}</span>
            </div>
            <div className="flex justify-between items-center border-b border-[var(--zed-border-subtle)] pb-2.5">
              <span className="text-xs font-medium text-zinc-600">Full Name</span>
              <span className="text-sm font-semibold text-zinc-950">{verifiedData.fullName}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-zinc-600">Login Email</span>
              <span className="text-sm font-semibold text-zinc-950">{verifiedData.email}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={() => navigate("/login")}
              className="saas-btn saas-btn-primary w-full h-11"
            >
              Go to Sign In
              <ArrowRight size={16} />
            </button>
            <p className="text-sm text-zinc-600">
              Admin will grant access to your portal soon
            </p>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verify Your Account">
      <div className="space-y-6">
        <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-200">
                <ShieldCheck className="h-6 w-6 text-accent" />
            </div>
            <p className="text-sm text-zinc-600">
                We've sent a 6-digit code to <br/>
                <span className="font-semibold text-zinc-950">{email}</span>
            </p>
        </div>

        {error && (
            <div className="px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-[var(--radius-sm)] text-red-700 text-sm text-center">
                {error}
            </div>
        )}

        {success && (
            <div className="px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-[var(--radius-sm)] text-emerald-800 text-sm text-center">
                {success}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
            <OTPInput length={6} value={otp} onChange={setOtp} />
            
            <button
                type="submit"
                disabled={loading || otp.length !== 6 || !!success}
                className="saas-btn saas-btn-primary w-full h-11"
            >
                {loading ? (
                    <>
                        <Loader2 className="animate-spin h-4 w-4" />
                        Verifying...
                    </>
                ) : (
                    <>
                        Verify Account
                        <ArrowRight size={16} />
                    </>
                )}
            </button>
        </form>

        <div className="text-center">
            <p className="text-sm text-zinc-600">
                Didn't receive the code?{" "}
                <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendTimer > 0}
                    className="font-semibold text-accent hover:text-accent-hover disabled:opacity-50 disabled:cursor-not-allowed hover:underline"
                >
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend"}
                </button>
            </p>
        </div>

        <div className="text-center">
             <Link to="/login" className="text-sm text-zinc-600 font-medium hover:text-zinc-950 transition">
                Back to Sign In
             </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
