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

export const Route = createFileRoute("/receptionist")({
  ssr: false,
  component: ReceptionistLayout,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

const nav = [
  { to: "/receptionist", label: "Dashboard", icon: LayoutDashboard },
  { to: "/receptionist/appointments", label: "Appointments", icon: CalendarCheck },
  { to: "/receptionist/profile", label: "Profile", icon: UserRound },
];

function ReceptionistLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileImage, setProfileImage] = useState("");

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  useEffect(() => {
    if (!user || user.role !== "receptionist") {
      navigate({ to: "/login" });
    }
  }, [user, navigate]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user?.id) return;

    fetch(`${BASE}/receptionist/get_profile.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: user.id,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user.profile_image) {
          setProfileImage(data.user.profile_image);
        }
      });
  }, [user, pathname]);

  if (!user || user.role !== "receptionist") return null;

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 mb-10">
        <div className="w-12 h-12 rounded-full bg-[#dfa24f] flex items-center justify-center font-bold">
          E
        </div>
        <h1 className="text-2xl font-serif">Elegance</h1>
      </div>

      <nav className="space-y-3 flex-1 overflow-y-auto">
        {nav.map((item) => {
          const Icon = item.icon;
          const active =
            item.to === "/receptionist"
              ? pathname === item.to
              : pathname.startsWith(item.to);

          return (
            <Link
              key={item.to}
              to={item.to as any}
              className={`flex items-center gap-3 px-5 py-3 rounded-full font-medium transition-all duration-300 ${
                active
                  ? "bg-[#d39a72] text-white shadow-md"
                  : "hover:bg-white/10 hover:translate-x-1"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => {
          logout();
          navigate({ to: "/login" });
        }}
        className="flex items-center gap-3 px-5 py-3 rounded-full hover:bg-white/10"
      >
        <LogOut className="w-5 h-5" />
        Logout
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-[#fbf3ec] flex">
      <aside className="w-72 bg-[#5a3049] text-white min-h-screen p-6 hidden lg:flex flex-col">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-72 bg-[#5a3049] text-white p-6 flex flex-col transform transition-transform duration-300 lg:hidden ${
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

      <main className="flex-1 min-w-0">
        <header className="h-20 sm:h-24 bg-white border-b flex items-center justify-between px-4 sm:px-6 lg:px-10 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl border bg-[#fbf3ec] flex items-center justify-center"
            >
              <Menu className="w-5 h-5 text-[#5a3049]" />
            </button>

            <div>
              <p className="text-sm text-gray-500">
                {pathname === "/receptionist"
                  ? "Good Day 👋"
                  : pathname === "/receptionist/appointments"
                  ? "Appointments"
                  : pathname === "/receptionist/profile"
                  ? "Profile"
                  : "Welcome back"}
              </p>

              <h2 className="text-xl sm:text-2xl font-serif text-[#5a3049]">
                {pathname === "/receptionist"
                  ? `Welcome back, ${user.name}`
                  : pathname === "/receptionist/appointments"
                  ? "Manage Appointments"
                  : pathname === "/receptionist/profile"
                  ? "Manage Profile"
                  : "Receptionist"}
              </h2>
            </div>
          </div>

          <Link to="/receptionist/profile">
            {profileImage ? (
              <img
                src={`${BASE}/${profileImage}`}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-[#d8a04d]"
              />
            ) : (
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#dfa24f] text-white flex items-center justify-center font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
          </Link>
        </header>

        <div className="p-4 sm:p-6 lg:p-10 overflow-x-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default ReceptionistLayout;