import {
  createFileRoute,
  Outlet,
  Link,
  useRouterState,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";

import {
  LayoutDashboard,
  CalendarPlus,
  CalendarCheck,
  CreditCard,
  UserRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";

export const Route = createFileRoute("/client")({
  ssr: false,
  component: ClientLayout,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

const nav = [
  { to: "/client", label: "Dashboard", icon: LayoutDashboard },
  { to: "/client/book-appointment", label: "Book Appointment", icon: CalendarPlus },
  { to: "/client/my-appointments", label: "My Appointments", icon: CalendarCheck },
  { to: "/client/payments", label: "Payments", icon: CreditCard },
  { to: "/client/profile", label: "Profile", icon: UserRound },
];

function ClientLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileImage, setProfileImage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });
  const headerContent =
  pathname === "/client"
    ? {
        small: "Good Day 👋",
        title: `Welcome back, ${user?.name}`,
        subtitle: "Manage your dashboard and bookings easily.",
      }
    : pathname === "/client/book-appointment"
    ? {
        small: "Booking",
        title: "Book Appointment",
        subtitle: "Choose your service, stylist, date and time.",
      }
    : pathname === "/client/my-appointments"
    ? {
        small: "Appointments",
        title: "My Appointments",
        subtitle: "View and track your booked appointments.",
      }
    : pathname === "/client/payments"
    ? {
        small: "Payments",
        title: "My Payments",
        subtitle: "View your payment history.",
      }
    : pathname === "/client/profile"
    ? {
        small: "Profile",
        title: "Manage Profile",
        subtitle: "Update your personal details.",
      }
    : {
        small: "Good Day 👋",
        title: `Welcome back, ${user?.name}`,
        subtitle: "Manage your appointments and profile easily.",
      };

  useEffect(() => {
    if (!user || user.role !== "client") {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user?.id) return;

    fetch(`${BASE}/client/get_profile.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user.profile_image) {
          setProfileImage(data.user.profile_image);
        }
      });
  }, [user, pathname]);

  if (!user || user.role !== "client") {
    return (
      <div className="min-h-screen grid place-items-center text-muted-foreground">
        Checking access...
      </div>
    );
  }

  const SidebarContent = () => (
    <>
      <Link
        to="/"
        className="flex items-center gap-2 p-6 border-b border-white/10"
      >
        <span className="w-9 h-9 rounded-full btn-gold grid place-items-center font-bold">
          E
        </span>
        <span className="font-display text-lg">Elegance Client</span>
      </Link>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const active =
            item.to === "/client"
              ? pathname === item.to
              : pathname.startsWith(item.to);

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-300 ${
                active
  ? "bg-[#d39a72] text-white shadow-md"
  : "hover:bg-white/10 hover:translate-x-1"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => {
          logout();
          navigate({ to: "/" });
        }}
        className="m-3 flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm hover:bg-white/5"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </>
  );

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-primary text-primary-foreground hidden lg:flex flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-72 bg-primary text-primary-foreground flex flex-col transform transition-transform duration-300 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        <SidebarContent />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-card border-b px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl border bg-background grid place-items-center shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="text-xs sm:text-sm text-muted-foreground">
  {headerContent.small}
</div>

<div className="font-display text-lg sm:text-2xl text-primary truncate">
  {headerContent.title}
</div>

<p className="hidden sm:block text-sm text-muted-foreground">
  {headerContent.subtitle}
</p>
            </div>
          </div>

          <Link to="/client/profile" className="shrink-0">
            {profileImage ? (
              <img
                src={`${BASE}/${profileImage}`}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border"
              />
            ) : (
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full btn-gold grid place-items-center font-bold">
                {user.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </Link>
        </header>

        <main className="p-4 sm:p-6 overflow-x-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default ClientLayout;