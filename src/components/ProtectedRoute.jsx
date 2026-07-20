import { Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export function ProtectedRoute({ unauthenticatedElement }) {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) return null;
  if (!user) return unauthenticatedElement;

  return <Outlet />;
}
