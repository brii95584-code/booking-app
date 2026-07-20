import { Outlet, useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";
import { AnnouncementBanner } from "./AnnouncementBanner";

export function AppLayout({ userType, isAdmin }) {
  const location = useLocation();
  const admin = isAdmin ?? location.pathname.startsWith("/admin");
  const type = userType || (location.pathname.startsWith("/provider") ? "provider" : "customer");

  return (
    <div className="min-h-screen bg-background">
      <Navbar userType={type} isAdmin={admin} />
      <main className={admin ? "md:pl-60" : "md:pt-16"}>
        <div className={admin ? "pt-16 pb-24 md:pt-0 md:pb-8" : "pb-24 md:pb-8"}>
          {!admin && <AnnouncementBanner />}
          <Outlet />
        </div>
      </main>
    </div>
  );
}
