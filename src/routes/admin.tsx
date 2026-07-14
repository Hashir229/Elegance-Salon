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
  Calendar,
  Users,
  Scissors,
  Package,
  BarChart3,
  CreditCard,
  Settings,
  UserRound,
  LogOut,
  MessageSquare,
  Star,
  Menu,
  X,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  ssr: false,
  component: AdminLayout,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/appointments", label: "Appointments", icon: Calendar },
  { to: "/admin/clients", label: "Clients", icon: Users },
  { to: "/admin/staff", label: "Staff", icon: Scissors },
  { to: "/admin/stylists", label: "Stylists", icon: UserRound },
  { to: "/admin/inventory", label: "Inventory", icon: Package },
  { to: "/admin/contact-messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/reviews", label: "Reviews", icon: Star },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    fetch(`${BASE}/admin/get_settings.php`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setSettings(data.settings);
        }
      })
      .catch((err) => console.error("Settings load error:", err));
  }, [pathname]);

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen grid place-items-center text-muted-foreground">
        Checking access...
      </div>
    );
  }

  const logoUrl = settings?.salon_logo
    ? `${BASE}/${settings.salon_logo}`
    : "";

  const SidebarContent = () => (
    <>
      <Link
        to="/"
        className="flex items-center gap-3 p-6 border-b border-white/10"
      >
        {logoUrl ? (
          <img
            src={logoUrl}
            className="w-10 h-10 rounded-full object-cover border-2 border-[#d8a04d]"
          />
        ) : (
          <span className="w-10 h-10 rounded-full btn-gold grid place-items-center font-bold">
            E
          </span>
        )}

        <span className="font-display text-lg">
          {settings?.salon_name || "Elegance"}
        </span>
      </Link>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const active =
            item.to === "/admin"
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
        className="m-3 flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium hover:bg-white/10 hover:translate-x-1 transition-all duration-300"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </>
  );

  return (
    <div className="min-h-screen flex bg-muted/30">
      <aside className="w-64 bg-primary text-primary-foreground hidden lg:flex flex-col">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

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
        <header className="bg-card border-b px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl border bg-background grid place-items-center"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <div className="text-xs text-muted-foreground">
                {pathname === "/admin"
                  ? "Good Day 👋"
                  : pathname === "/admin/settings"
                  ? "Settings"
                  : pathname === "/admin/reports"
                  ? "Reports"
                  : "Admin Panel"}
              </div>

              <div className="font-display text-base sm:text-lg text-primary">
                {pathname === "/admin"
                  ? `Welcome back, ${user.name}`
                  : pathname === "/admin/settings"
                  ? "Salon Settings"
                  : pathname === "/admin/reports"
                  ? "Reports & Analytics"
                  : user.name}
              </div>
            </div>
          </div>

          <Link to="/admin/settings">
            {logoUrl ? (
              <img
                src={logoUrl}
                className="w-10 h-10 rounded-full object-cover border-2 border-[#d8a04d]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full btn-gold grid place-items-center font-semibold">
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

export default AdminLayout;