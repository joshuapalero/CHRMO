import { useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, CheckCircle, Eye, EyeOff } from "lucide-react";
import AuthLayout from "@components/Custom/Auth/AuthLayout";
import { forgotPassword, resetPassword } from "@/Service/Auth";
import OTPInput from "./OTPInput";
import axios from "axios";
import SEO from "@/components/Global/SEO";
import { useToastStore } from "@/stores";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);

  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"request" | "verify">("request");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Step 2 State
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleRequestOTP = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setError("");
    setIsSubmitting(true);

    try {
      await forgotPassword({ email });
      setStep("verify");
      showToast("Verification code sent to your email", "success");
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(msg || "Failed to send code. Please check your email.");
      showToast(msg || "Failed to send code", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Please enter the 6-digit code.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await resetPassword({
        identifier: email,
        otp,
        newPassword,
        confirmNewPassword: confirmPassword
      });
      setIsSuccess(true);
      showToast("Password reset successfully!", "success");
      setTimeout(() => navigate("/login"), 3000);
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(msg || "Failed to reset password. Code may be invalid or expired.");
      showToast(msg || "Reset failed", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const labelClass = "block text-sm font-medium text-zinc-900 mb-1.5";
  const inputClass = "saas-input";

  return (
    <AuthLayout title={isSuccess ? "Success" : step === "request" ? "Reset Password" : "Enter Code"}>
      <SEO 
        title="Forgot Password"
        description="Reset your CHRMO account password using a secure verification code."
      />
      
      <div className="space-y-6">
        {isSuccess ? (
          <div className="text-center space-y-4">
            <div className="mx-auto w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-200">
              <CheckCircle className="h-7 w-7 text-accent" />
            </div>
            <h3 className="text-xl font-semibold text-zinc-950">Password Updated</h3>
            <p className="text-zinc-600 text-sm">
              Your password has been changed successfully. Redirecting to sign in...
            </p>
          </div>
        ) : step === "request" ? (
          <>
            <p className="text-center text-zinc-600 text-sm">
              Enter your email address and we'll send you a 6-digit code to reset your password.
            </p>

            <form onSubmit={handleRequestOTP} className="space-y-5">
              {error && (
                <div className="px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-[var(--radius-sm)] text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="forgot-email" className={labelClass}>Email Address</label>
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="name@agency.gov.ph"
                  autoComplete="email"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="saas-btn saas-btn-primary w-full h-11"
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                  "Send Code"
                )}
              </button>

              <div className="text-center">
                <Link
                  to="/login"
                  className="text-sm font-medium text-zinc-600 hover:text-zinc-950 inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ArrowLeft size={15} />
                  Back to Sign In
                </Link>
              </div>
            </form>
          </>
        ) : (
          <>
            <p className="text-center text-zinc-600 text-sm">
              Enter the 6-digit code sent to <br /><span className="font-semibold text-zinc-950">{email}</span>
            </p>

            <form onSubmit={handleResetPassword} className="space-y-5">
              {error && (
                <div className="px-3.5 py-2.5 bg-red-50 border border-red-200 rounded-[var(--radius-sm)] text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div className="flex justify-center pb-1">
                <OTPInput 
                  length={6}
                  value={otp}
                  onChange={setOtp}
                />
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="new-password" className={labelClass}>New Password</label>
                  <div className="relative">
                    <input
                      id="new-password"
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="saas-input pr-11"
                      placeholder="Enter new password"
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

                <div>
                  <label htmlFor="confirm-password" className={labelClass}>Confirm Password</label>
                  <input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                    placeholder="Re-enter new password"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || otp.length !== 6}
                className="saas-btn saas-btn-primary w-full h-11"
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin h-5 w-5" />
                ) : (
                  "Reset Password"
                )}
              </button>

              <button
                type="button"
                onClick={() => setStep("request")}
                className="w-full text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors py-1"
              >
                Change Email Address
              </button>
            </form>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
