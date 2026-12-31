import { useState, useEffect, FormEvent } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { ShieldCheck, Loader2, ArrowRight, UserCheck } from "lucide-react";
import AuthLayout from "@components/Custom/Auth/AuthLayout";
import OTPInput from "./OTPInput";
import { verifyApplicantOTP } from "@/Service/Recruitment";
import axios from "axios";

interface LocationState {
  email?: string;
  applicantId?: number;
}

export default function VerifyApplicant() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [applicantId, setApplicantId] = useState<number | null>(null);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const state = location.state as LocationState;
    const searchParams = new URLSearchParams(location.search);
    
    const targetEmail = state?.email || searchParams.get('email');
    const targetId = state?.applicantId || Number(searchParams.get('id'));

    if (targetEmail) setEmail(targetEmail);
    if (targetId) setApplicantId(targetId);

    if (!targetEmail || !targetId) {
        navigate("/careers", { replace: true });
    }
  }, [location, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!applicantId) return;
    if (otp.length !== 6) {
        setError("Please enter the 6-digit code sent to your email.");
        return;
    }

    setLoading(true);
    setError("");

    try {
        await verifyApplicantOTP({ applicantId, otp });
        setSuccess("Email verified successfully!");
        setVerified(true);
    } catch (err: unknown) {
        console.error("Verification error:", err);
        const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
        setError(msg || "Verification failed. Please check your code and try again.");
    } finally {
        setLoading(false);
    }
  };

  if (verified) {
    return (
      <AuthLayout title="Application Verified">
        <div className="space-y-6 text-center">
          <div className="mx-auto w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-200">
            <UserCheck className="h-7 w-7 text-accent" />
          </div>
          
          <div className="space-y-1.5">
            <h3 className="text-xl font-semibold text-zinc-950">Verification Complete</h3>
            <p className="text-sm text-zinc-600 leading-relaxed">
                Thank you for verifying your email. Your job application has been successfully submitted and is now under review by our HR team.
            </p>
          </div>

          <div className="bg-emerald-50 rounded-[var(--radius-sm)] p-4 border border-emerald-200 text-left">
            <p className="text-sm text-emerald-900 leading-relaxed">
                <strong>Next Steps:</strong> We will notify you via email regarding the status of your application. Please keep an eye on your inbox for interview invitations or further instructions.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => navigate("/careers")}
              className="saas-btn saas-btn-primary w-full h-11"
            >
              Back to Careers
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Verify Your Application">
      <div className="space-y-6">
        <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-200">
                <ShieldCheck className="h-6 w-6 text-accent" />
            </div>
            <p className="text-sm text-zinc-600">
                To complete your application, please enter the 6-digit verification code we sent to: <br/>
                <span className="font-semibold text-zinc-950">{email}</span>
            </p>
        </div>

        {error && (
            <div className="px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-[var(--radius-sm)] text-red-700 text-sm text-center">
                {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
            <OTPInput length={6} value={otp} onChange={setOtp} />
            
            <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="saas-btn saas-btn-primary w-full h-11"
            >
                {loading ? (
                    <>
                        <Loader2 className="animate-spin h-4 w-4" />
                        Verifying...
                    </>
                ) : (
                    <>
                        Verify & Submit Application
                        <ArrowRight size={16} />
                    </>
                )}
            </button>
        </form>

        <div className="text-center pt-1">
             <Link to="/careers" className="text-sm font-medium text-zinc-600 hover:text-zinc-950 transition">
                Cancel Application
             </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
