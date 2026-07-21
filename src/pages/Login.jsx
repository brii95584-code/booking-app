import { useMemo, useState } from "react";
import { LogIn, Mail, Lock, Sparkles } from "lucide-react";
import { AuthLayout } from "@/components/AuthLayout";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";
import { getDemoAccounts } from "@/api/demoAuth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const demoAccounts = useMemo(() => getDemoAccounts(), []);

  const fillDemoAccount = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = "/";
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={LogIn}
      title="Welcome back"
      subtitle="Log in to your account"
      footer={
        <>
          Don't have an account?{" "}
          <a href="/register" className="text-pink-600 font-semibold">
            Create one
          </a>
        </>
      }
    >
      {error && (
        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg mb-4">{error}</div>
      )}

      <div className="mb-4 rounded-2xl border border-pink-200 bg-pink-50 p-3 text-sm text-pink-700">
        <div className="mb-2 flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4" /> Demo accounts ready
        </div>
        <div className="space-y-2">
          {demoAccounts.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => fillDemoAccount(account.email, account.password)}
              className="flex w-full items-center justify-between rounded-xl border border-pink-200 bg-white px-3 py-2 text-left text-sm"
            >
              <span>{account.label}</span>
              <span className="text-stone-500">{account.email}</span>
            </button>
          ))}
        </div>
      </div>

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
        <div>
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
          <div className="text-right mt-2">
            <a href="/forgot-password" className="text-xs text-pink-600 font-medium">
              Forgot password?
            </a>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-2xl bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white font-semibold"
        >
          {loading ? "Logging in..." : "Log In"}
        </button>
      </form>
    </AuthLayout>
  );
}
