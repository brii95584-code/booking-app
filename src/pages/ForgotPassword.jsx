import { useState } from "react";
import { Mail, KeyRound } from "lucide-react";
import { AuthLayout } from "@/components/AuthLayout";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await base44.auth.resetPasswordRequest(email);
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  return (
    <AuthLayout
      icon={KeyRound}
      title="Reset your password"
      subtitle="We'll email you a link to reset it"
      footer={
        <a href="/login" className="text-pink-600 font-semibold">
          Back to Login
        </a>
      }
    >
      {sent ? (
        <div className="text-center text-sm text-stone-600 py-4">
          If an account exists for <strong>{email}</strong>, we've sent a link to reset your password.
        </div>
      ) : (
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
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-2xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-semibold"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
