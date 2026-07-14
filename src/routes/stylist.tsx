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
  CalendarCheck,
  UserRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";

export const Route = createFileRoute("/stylist")({
  ssr: false,
  component: StylistLayout,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

const nav = [
  { to: "/stylist", label: "Dashboard", icon: LayoutDashboard },
  { to: "/stylist/appointments", label: "My Appointments", icon: CalendarCheck },
  { to: "/stylist/profile", label: "Profile", icon: UserRound },
];

function StylistLayout() {
  const [profileImage, setProfileImage] = useState("");
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  const headerContent =
  pathname === "/stylist"
    ? {
        small: "Good Day 👋",
        title: `Welcome back, ${user?.name}`,
        subtitle: "Manage your dashboard and appointments easily.",
      }
    : pathname === "/stylist/appointments"
    ? {
        small: "Appointments",
        title: "Manage Appointments",
        subtitle: "View and update your assigned appointments.",
      }
    : pathname === "/stylist/profile"
    ? {
        small: "Profile",
        title: "Manage Profile",
        subtitle: "Update your personal and professional details.",
      }
    : {
        small: "Good Day 👋",
        title: `Welcome back, ${user?.name}`,
        subtitle: "Manage your assigned appointments easily.",
      };

  useEffect(() => {
    if (!user || user.role !== "stylist") {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
  if (!user?.stylist_id) return;

  fetch(`${BASE}/stylist/get_profile.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      stylist_id: user.stylist_id,
    }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.success && data.profile?.image) {
        setProfileImage(data.profile.image);
      }
    });
}, [user]);

  if (!user || user.role !== "stylist") {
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
        <span className="font-display text-lg">Elegance Stylist</span>
      </Link>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const active =
            item.to === "/stylist"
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

          <Link to="/stylist/profile">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full btn-gold overflow-hidden grid place-items-center font-bold">
  {profileImage ? (
    <img
      src={`${BASE}/uploads/stylists/${profileImage}`}
      alt={user.name}
      className="w-full h-full object-cover"
    />
  ) : (
    user.name?.charAt(0).toUpperCase()
  )}
</div>
          </Link>
        </header>

        <main className="p-4 sm:p-6 overflow-x-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default StylistLayout;