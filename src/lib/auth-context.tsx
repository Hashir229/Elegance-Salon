import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role =
  | "client"
  | "admin"
  | "stylist"
  | "receptionist";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  stylist_id?: number | null;
}

interface AuthCtx {
  user: User | null;

  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; user?: User }>;

  register: (
    u: User & { password: string }
  ) => Promise<{ ok: boolean; error?: string }>;

  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = "elegance_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  const persist = (u: User | null) => {
    setUser(u);

    if (typeof window !== "undefined") {
      if (u) localStorage.setItem(KEY, JSON.stringify(u));
      else localStorage.removeItem(KEY);
    }
  };

  const login: AuthCtx["login"] = async (email, password) => {
    try {
     const res = await fetch(
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/login.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await res.json();

      if (data.success) {
        const loggedUser: User = {
          id: Number(data.user.id),
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
          stylist_id: data.user.stylist_id ?? null,
        };

        persist(loggedUser);

        return {
          ok: true,
          user: loggedUser,
        };
      }

      return {
        ok: false,
        error: data.message,
      };
    } catch (error) {
      console.error("LOGIN ERROR:", error);

      return {
        ok: false,
        error: String(error),
      };
    }
  };

  const register: AuthCtx["register"] = async (u) => {
    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/register.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: u.name,
            email: u.email,
            phone: (u as any).phone,
            password: u.password,
            role: u.role,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        return { ok: true };
      }

      return {
        ok: false,
        error: data.message,
      };
    } catch (error) {
      return {
        ok: false,
        error: "Registration failed",
      };
    }
  };

  return (
    <Ctx.Provider value={{ user, login, register, logout: () => persist(null) }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);

  if (!c) {
    throw new Error("useAuth must be inside AuthProvider");
  }

  return c;
}