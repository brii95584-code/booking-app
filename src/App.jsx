import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";

import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { queryClientInstance } from "@/lib/query-client";

import { ScrollToTop } from "@/components/ScrollToTop";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Toaster } from "@/components/ui/toaster";
import { SplashScreen } from "@/components/SplashScreen";
import { Onboarding } from "@/components/Onboarding";
import { RoleSelector } from "@/components/RoleSelector";
import { UserNotRegisteredError } from "@/components/UserNotRegisteredError";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppLayout } from "@/components/AppLayout";

import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";

import Home from "@/pages/Home";
import ProviderDetail from "@/pages/ProviderDetail";
import Checkout from "@/pages/Checkout";
import MyBookings from "@/pages/MyBookings";
import Favorites from "@/pages/Favorites";
import Account from "@/pages/Account";

import ProviderDashboard from "@/pages/ProviderDashboard";
import ProviderBookings from "@/pages/ProviderBookings";
import ProviderBookingDetails from "@/pages/ProviderBookingDetails";
import ProviderServices from "@/pages/ProviderServices";
import ProviderAddService from "@/pages/ProviderAddService";
import ProviderClients from "@/pages/ProviderClients";
import ProviderEarnings from "@/pages/ProviderEarnings";
import ProviderProfile from "@/pages/ProviderProfile";
import ProviderBusinessSettings from "@/pages/ProviderBusinessSettings";
import ProviderHours from "@/pages/provider-settings/ProviderHours";
import ProviderBreaks from "@/pages/provider-settings/ProviderBreaks";
import ProviderDaysOff from "@/pages/provider-settings/ProviderDaysOff";
import ProviderBookingSettings from "@/pages/provider-settings/ProviderBookingSettings";
import ProviderCancellationPolicy from "@/pages/provider-settings/ProviderCancellationPolicy";
import ProviderNotificationSettings from "@/pages/provider-settings/ProviderNotificationSettings";
import ProviderSetup from "@/pages/ProviderSetup";

import AdminOverview from "@/pages/admin/AdminOverview";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminProviders from "@/pages/admin/AdminProviders";
import AdminBookings from "@/pages/admin/AdminBookings";
import AdminSettings from "@/pages/admin/AdminSettings";

import PageNotFound from "@/pages/PageNotFound";

function RoleGate() {
  const { user } = useAuth();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function ensureUserType() {
      if (user && !user.user_type && user.role !== "admin") {
        const stored = localStorage.getItem("STYLO_selected_role");
        if (stored) {
          const { base44 } = await import("@/api/base44Client");
          await base44.auth.updateMe({ user_type: stored });
        }
      }
      setReady(true);
    }
    ensureUserType();
  }, [user]);

  if (!ready) return null;

  const isAdmin = user?.role === "admin";
  const selectedRole = localStorage.getItem("STYLO_selected_role");
  const userType = user?.user_type || (user?.role === "admin" ? "admin" : selectedRole || "customer");

  return (
    <Routes>
      <Route element={<AppLayout userType={userType} isAdmin={isAdmin} />}>
        <Route
          index
          element={isAdmin ? <Navigate to="/admin" replace /> : userType === "provider" ? <Navigate to="/provider/dashboard" replace /> : <Home />}
        />

        <Route path="provider/dashboard" element={<ProviderDashboard />} />
        <Route path="provider/bookings" element={<ProviderBookings />} />
        <Route path="provider/bookings/:id" element={<ProviderBookingDetails />} />
        <Route path="provider/services" element={<ProviderServices />} />
        <Route path="provider/add-service" element={<ProviderAddService />} />
        <Route path="provider/clients" element={<ProviderClients />} />
        <Route path="provider/earnings" element={<ProviderEarnings />} />
        <Route path="provider/profile" element={<ProviderProfile />} />
        <Route path="provider/settings" element={<ProviderBusinessSettings />} />
        <Route path="provider/settings/hours" element={<ProviderHours />} />
        <Route path="provider/settings/breaks" element={<ProviderBreaks />} />
        <Route path="provider/settings/days-off" element={<ProviderDaysOff />} />
        <Route path="provider/settings/booking" element={<ProviderBookingSettings />} />
        <Route path="provider/settings/cancellation" element={<ProviderCancellationPolicy />} />
        <Route path="provider/settings/notifications" element={<ProviderNotificationSettings />} />
        <Route path="provider/setup" element={<ProviderSetup />} />

        <Route path="providers/:id" element={<ProviderDetail />} />
        <Route path="checkout/:bookingId" element={<Checkout />} />
        <Route path="favorites" element={<Favorites />} />
        <Route path="my-bookings" element={<MyBookings />} />
        <Route path="account" element={<Account />} />

        <Route path="admin" element={<AdminOverview />} />
        <Route path="admin/users" element={<AdminUsers />} />
        <Route path="admin/providers" element={<AdminProviders />} />
        <Route path="admin/bookings" element={<AdminBookings />} />
        <Route path="admin/control-panel" element={<AdminSettings />} />
        <Route path="admin/settings" element={<AdminSettings />} />

        <Route path="*" element={<PageNotFound />} />
      </Route>
    </Routes>
  );
}

function AuthenticatedApp() {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();
  const location = useLocation();
  const [splashDone, setSplashDone] = useState(false);

  const stillLoading = !splashDone || isLoadingAuth || isLoadingPublicSettings;

  if (stillLoading) {
    return <SplashScreen onDone={() => setSplashDone(true)} />;
  }

  if (authError?.type === "user_not_registered") {
    return <UserNotRegisteredError />;
  }

  if (authError?.type === "auth_required") {
    const onboardingDone = localStorage.getItem("STYLO_onboarding_done") === "true";
    const selectedRole = localStorage.getItem("STYLO_selected_role");
    const publicPaths = ["/login", "/register", "/forgot-password", "/reset-password"];

    if (!onboardingDone) return <Onboarding />;
    if (!selectedRole) return <RoleSelector preAuth />;

    if (publicPaths.includes(location.pathname)) {
      return (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      );
    }

    return <Navigate to="/login" replace />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/*" element={<RoleGate />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <CurrencyProvider>
          <BrowserRouter>
            <ScrollToTop />
            <ErrorBoundary>
              <AppRoot />
            </ErrorBoundary>
            <Toaster />
          </BrowserRouter>
        </CurrencyProvider>
      </QueryClientProvider>
    </AuthProvider>
  );
}

function AppRoot() {
  return <AuthenticatedApp />;
}

