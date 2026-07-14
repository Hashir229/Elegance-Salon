import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, Scissors, Bell } from "lucide-react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";

const links = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/appointments", label: "Appointments" },
  { to: "/gallery", label: "Gallery" },
  { to: "/staff", label: "Staff" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const handleBookAppointment = async () => {
    if (user) {
      window.location.href = "/appointments";
      return;
    }

    const result = await Swal.fire({
      icon: "warning",
      title: "Login Required",
      text: "Please login or register before booking an appointment.",
      showCancelButton: true,
      confirmButtonText: "Login / Register",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#b8860b",
      cancelButtonColor: "#6b7280",
    });

    if (result.isConfirmed) {
      window.location.href = "/login";
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  const isHome = pathname === "/";
  const transparent = isHome && !scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        transparent
          ? "bg-transparent"
          : "bg-background/90 backdrop-blur-md shadow-[0_2px_20px_-10px_rgba(123,79,107,0.3)]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="w-10 h-10 rounded-full grid place-items-center btn-gold">
            <Scissors className="w-5 h-5" />
          </span>
          <span className={`font-display text-2xl tracking-tight ${transparent ? "text-white" : "text-primary"}`}>
            Elegance <span className="text-accent">Salon</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {links.map((l) => {
            const active = pathname === l.to;

            if (l.to === "/appointments") {
              return (
                <button
                  key={l.to}
                  type="button"
                  onClick={handleBookAppointment}
                  className={`relative text-sm font-medium transition-colors ${
                    transparent ? "text-white/90 hover:text-white" : active ? "text-accent" : "text-foreground/80 hover:text-primary"
                  }`}
                >
                  {l.label}
                  {active && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-accent" />}
                </button>
              );
            }

            return (
              <Link
                key={l.to}
                to={l.to}
                className={`relative text-sm font-medium transition-colors ${
                  transparent ? "text-white/90 hover:text-white" : active ? "text-accent" : "text-foreground/80 hover:text-primary"
                }`}
              >
                {l.label}
                {active && <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-accent" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
             

              {user.role === "admin" && (
                <Link to="/admin">
                  <Button variant="outline" size="sm">Admin</Button>
                </Link>
              )}

              <Button variant="ghost" size="sm" onClick={handleLogout} className={transparent ? "text-white hover:bg-white/10" : ""}>
                Logout
              </Button>
            </>
          ) : (
            <Link to="/login" className={`text-sm font-medium ${transparent ? "text-white" : "text-primary"}`}>
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={handleBookAppointment}
            className="btn-gold shimmer px-5 py-2.5 rounded-full text-sm font-semibold"
          >
            Book Appointment
          </button>
        </div>

        <button
          className={`lg:hidden p-2 ${transparent ? "text-white" : "text-primary"}`}
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      <div
        className={`lg:hidden absolute top-20 inset-x-0 bg-background shadow-lg transition-all duration-300 origin-top ${
          open ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0 pointer-events-none"
        }`}
      >
        <nav className="flex flex-col p-5 gap-1">
          {links.map((l) => {
            if (l.to === "/appointments") {
              return (
                <button
                  key={l.to}
                  type="button"
                  onClick={handleBookAppointment}
                  className={`px-4 py-3 rounded-lg text-left ${
                    pathname === l.to ? "bg-accent/10 text-accent" : "text-foreground"
                  }`}
                >
                  {l.label}
                </button>
              );
            }

            return (
              <Link
                key={l.to}
                to={l.to}
                className={`px-4 py-3 rounded-lg ${pathname === l.to ? "bg-accent/10 text-accent" : "text-foreground"}`}
              >
                {l.label}
              </Link>
            );
          })}

          <div className="border-t my-2" />

          {user ? (
            <>
              {user.role === "admin" && <Link to="/admin" className="px-4 py-3 rounded-lg">Admin Panel</Link>}
              <button onClick={handleLogout} className="px-4 py-3 rounded-lg text-left">Logout</button>
            </>
          ) : (
            <Link to="/login" className="px-4 py-3 rounded-lg">Login / Register</Link>
          )}

          <button
            type="button"
            onClick={handleBookAppointment}
            className="btn-gold rounded-full px-5 py-3 text-center font-semibold mt-2"
          >
            Book Appointment
          </button>
        </nav>
      </div>
    </header>
  );
}