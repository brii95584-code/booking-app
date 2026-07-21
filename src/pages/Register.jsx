import { useState } from "react";
import { UserPlus, Mail, Lock } from "lucide-react";
import { AuthLayout } from "@/components/AuthLayout";
import { Input } from "@/components/ui/input";
import { InputOTP } from "@/components/ui/input-otp";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";

export default function Register() {
  const [step, setStep] = useState("form"); // "form" | "otp"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      await base44.auth.register({ email, password });
      setStep("otp");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode: otp });
      base44.auth.setToken(result.access_token);
      window.location.href = "/";
    } catch (err) {
      setError(err.message || "Invalid or expired code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    await base44.auth.resendOtp(email);
    toast({ title: "Code resent", description: `We sent a new code to ${email}.` });
  };

  if (step === "otp") {
    return (
      <AuthLayout
        icon={Mail}
        title="Verify your email"
        subtitle={`We sent a code to ${email}`}
        footer={
          <>
            Didn't receive the code?{" "}
            <button onClick={handleResend} className="text-pink-600 font-semibold">
              Resend
            </button>
          </>
        }
      >
        {error && (
          <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg mb-4">{error}</div>
        )}
        <form onSubmit={handleVerify} className="space-y-6">
          <InputOTP maxLength={6} value={otp} onChange={setOtp} />
          <button
            type="submit"
            disabled={loading || otp.length < 6}
            className="w-full h-12 rounded-2xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-semibold"
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
        </form>
        <p className="text-center text-xs text-stone-400 mt-4">Enter the 6-digit code sent to your email.</p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Create your account"
      subtitle="Sign up to get started"
      footer={
        <>
          Already have an account?{" "}
          <a href="/login" className="text-pink-600 font-semibold">
            Log in
          </a>
        </>
      }
    >
      {error && (
        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg mb-4">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="pl-10 h-12"
          />
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="pl-10 h-12"
          />
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            className="pl-10 h-12"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-2xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-semibold"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>
    </AuthLayout>
  );
}
