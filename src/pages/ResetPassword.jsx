import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Lock, KeyRound } from "lucide-react";
import { AuthLayout } from "@/components/AuthLayout";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!token) {
    return (
      <AuthLayout icon={KeyRound} title="Invalid link" subtitle="This reset link is missing or expired">
        <a
          href="/forgot-password"
          className="block text-center w-full h-12 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-semibold leading-[48px]"
        >
          Request a new link
        </a>
      </AuthLayout>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      await base44.auth.resetPassword({ resetToken: token, newPassword: password });
      window.location.href = "/login";
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout icon={KeyRound} title="Set a new password" subtitle="Choose a new password for your account">
      {error && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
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
            placeholder="Confirm password"
            className="pl-10 h-12"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-2xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-semibold"
        >
          {loading ? "Saving..." : "Reset Password"}
        </button>
      </form>
    </AuthLayout>
  );
}
