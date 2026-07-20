import { Scissors, User, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";

export function RoleSelector({ preAuth = false }) {
  const navigate = useNavigate();

  const selectRole = async (role) => {
    localStorage.setItem("STYLO_selected_role", role);
    if (preAuth) {
      navigate("/register", { replace: true });
      return;
    }
    await base44.auth.updateMe({ user_type: role });
    navigate(role === "provider" ? "/provider/setup" : "/", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-blue-50 px-4">
      <div className="w-full max-w-lg">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-pink-400 to-blue-400 flex items-center justify-center mb-3">
            <Scissors className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold text-lg text-stone-900">STYLO</h1>
          <p className="text-stone-500 text-sm mt-2">How would you like to use the app?</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <button
            onClick={() => selectRole("customer")}
            className="text-left bg-white rounded-2xl p-6 border border-stone-200 hover:border-pink-400 hover:shadow-lg transition-all"
          >
            <User className="w-8 h-8 text-pink-600 mb-4" />
            <h3 className="font-bold text-stone-900">I'm a Customer</h3>
            <p className="text-sm text-stone-500 mt-1">Browse services and book appointments</p>
          </button>

          <button
            onClick={() => selectRole("provider")}
            className="text-left bg-white rounded-2xl p-6 border border-stone-200 hover:border-blue-400 hover:shadow-lg transition-all"
          >
            <Sparkles className="w-8 h-8 text-blue-600 mb-4" />
            <h3 className="font-bold text-stone-900">I'm a Service Provider</h3>
            <p className="text-sm text-stone-500 mt-1">List services and grow your business</p>
          </button>
        </div>

        {preAuth && (
          <p className="text-center text-sm text-muted-foreground mt-8">
            Already have an account?{" "}
            <a href="/login" className="text-pink-600 font-semibold">
              Log in instead
            </a>
          </p>
        )}
      </div>
    </div>
  );
}

