import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Heart,
  CalendarDays,
  Settings,
  LayoutDashboard,
  Scissors,
  Users,
  User,
  LogOut,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCurrency } from "@/contexts/CurrencyContext";
import { cn } from "@/lib/utils";

const CUSTOMER_TABS = [
  { to: "/", label: "Explore", icon: Home },
  { to: "/favorites", label: "Saved", icon: Heart },
  { to: "/my-bookings", label: "Bookings", icon: CalendarDays },
  { to: "/account", label: "Account", icon: Settings },
];

const PROVIDER_TABS = [
  { to: "/provider/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/provider/bookings", label: "Bookings", icon: CalendarDays },
  { to: "/provider/services", label: "Services", icon: Scissors },
  { to: "/provider/clients", label: "Clients", icon: Users },
  { to: "/provider/profile", label: "Profile", icon: User },
];

const ADMIN_TABS = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/providers", label: "Providers", icon: Scissors },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { to: "/admin/control-panel", label: "Control Panel", icon: Settings },
];

export function Navbar({ userType = "customer", isAdmin = false }) {
  if (isAdmin) return <AdminSidebar />;

  const tabs = userType === "provider" ? PROVIDER_TABS : CUSTOMER_TABS;
  const isProvider = userType === "provider";

  return (
    <>
      <MobileBottomBar tabs={tabs} isProvider={isProvider} />
      <DesktopTopBar tabs={tabs} isProvider={isProvider} />
    </>
  );
}

function MobileBottomBar({ tabs, isProvider }) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-border z-50 h-16 pb-[env(safe-area-inset-bottom)]">
      <div className="flex h-full items-stretch">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex-1 flex flex-col items-center justify-center gap-0.5"
          >
            {({ isActive }) => (
              <div
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 px-2 py-1",
                  isActive && isProvider && "bg-luxgold-soft text-luxbrown rounded-xl"
                )}
              >
                <Icon
                  className={cn(
                    "w-5 h-5",
                    isActive
                      ? isProvider
                        ? "text-luxbrown"
                        : "text-pink-500 fill-current"
                      : "text-stone-400"
                  )}
                />
                <span
                  className={cn(
                    "text-[10px]",
                    isActive ? (isProvider ? "text-luxbrown" : "text-pink-500") : "text-stone-400"
                  )}
                >
                  {label}
                </span>
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

function DesktopTopBar({ tabs, isProvider }) {
  const { currency, setCurrency, currencies } = useCurrency();
  const navigate = useNavigate();

  const visibleTabs = tabs.filter((t) => t.to !== "/account");

  return (
    <nav className="hidden md:flex fixed top-0 inset-x-0 h-16 bg-white/80 backdrop-blur-md border-b border-border z-50 px-6 items-center justify-between">
      <div className="flex items-center gap-8">
        <a href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-400 to-blue-400 flex items-center justify-center">
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg text-stone-900">STYLO</span>
        </a>
        <div className="flex items-center gap-1">
          {visibleTabs.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "px-4 py-2 rounded-xl text-sm font-medium transition-colors",
                  isActive
                    ? isProvider
                      ? "bg-luxgold-soft text-luxbrown"
                      : "bg-pink-50 text-pink-600"
                    : "text-stone-600 hover:bg-stone-100"
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="bg-stone-100 rounded-lg text-sm px-3 py-1.5 outline-none"
        >
          {Object.entries(currencies).map(([code, c]) => (
            <option key={code} value={code}>
              {c.label}
            </option>
          ))}
        </select>
        <button
          onClick={() => base44.auth.logout("/")}
          className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-stone-100 text-stone-500"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
}

function AdminSidebar() {
  return (
    <>
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-60 flex-col z-50 border-r border-stone-800/80 bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950">
        <div className="flex items-center gap-2 px-5 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
            <Scissors className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">STYLO</p>
            <p className="text-xs text-stone-400">Admin console</p>
          </div>
        </div>
        <div className="flex-1 px-3 space-y-1">
          {ADMIN_TABS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive ? "bg-amber-400 text-stone-900 shadow-sm" : "text-stone-300 hover:bg-stone-800/80"
                )
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </div>
        <AdminUserCard />
      </nav>
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-stone-900/95 z-50 h-16 border-t border-stone-800">
        <div className="flex h-full">
          {ADMIN_TABS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="flex-1 flex flex-col items-center justify-center gap-0.5">
              {({ isActive }) => (
                <>
                  <Icon className={cn("w-5 h-5", isActive ? "text-amber-400" : "text-stone-400")} />
                  <span className={cn("text-[10px]", isActive ? "text-amber-400" : "text-stone-400")}>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}

function AdminUserCard() {
  return (
    <div className="m-3 flex items-center gap-3 rounded-2xl border border-stone-800/80 bg-stone-900/70 p-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-stone-900">
        A
      </div>
      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-medium text-white">Admin</p>
        <p className="truncate text-xs text-stone-400">admin@STYLO.app</p>
      </div>
      <button onClick={() => base44.auth.logout("/")} className="text-stone-400 hover:text-white">
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );
}

