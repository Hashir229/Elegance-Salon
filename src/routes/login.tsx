import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { useAuth, type Role } from "@/lib/auth-context";
import { PageHero } from "@/components/PageHero";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Login — Elegance Salon" }] }),
  component: LoginPage,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

function LoginPage() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [mode, setMode] = useState<"auth" | "forgot" | "otp" | "reset">("auth");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirm, setConfirm] = useState("");
  const [role, setRole] = useState<Role>("client");

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  const goDashboard = (userRole: string) => {
    if (userRole === "admin") window.location.href = "/admin";
    else if (userRole === "receptionist") window.location.href = "/receptionist";
    else if (userRole === "stylist") window.location.href = "/stylist";
    else if (userRole === "client") window.location.href = "/client";
    else window.location.href = "/";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (tab === "login") {
      setLoading(true);
      const r = await login(email, password);
      setLoading(false);

      if (r.ok && r.user) {
        await Swal.fire({
          icon: "success",
          title: "Welcome Back!",
          text: "Login successful.",
          confirmButtonColor: "#b8860b",
        });

        goDashboard(r.user.role);
      } else {
        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: r.error || "Invalid email or password",
          confirmButtonColor: "#b8860b",
        });
      }
    } else {
      if (password !== confirm) {
        Swal.fire({
          icon: "warning",
          title: "Password Mismatch",
          text: "Password and confirm password must be same.",
          confirmButtonColor: "#b8860b",
        });
        return;
      }

      setLoading(true);
      const r = await register({
        name,
        email,
        phone: phone as any,
        role,
        password,
      } as any);
      setLoading(false);

      if (r.ok) {
        await Swal.fire({
          icon: "success",
          title: "Account Created!",
          text: "Now you can login and book your appointment.",
          confirmButtonColor: "#b8860b",
        });

        setTab("login");
        setPassword("");
        setConfirm("");
      } else {
        Swal.fire({
          icon: "error",
          title: "Registration Failed",
          text: r.error || "Something went wrong",
          confirmButtonColor: "#b8860b",
        });
      }
    }
  };

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch(`${BASE}/forgot_password.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "OTP Sent!",
        text: "Please check your email.",
        confirmButtonColor: "#b8860b",
      });
      setMode("otp");
    } else {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: data.message || "OTP could not be sent",
        confirmButtonColor: "#b8860b",
      });
    }
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await fetch(`${BASE}/verify_otp.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "OTP Verified!",
        text: "Now create your new password.",
        confirmButtonColor: "#b8860b",
      });
      setMode("reset");
    } else {
      Swal.fire({
        icon: "error",
        title: "Invalid OTP",
        text: data.message || "Please enter valid OTP",
        confirmButtonColor: "#b8860b",
      });
    }
  };

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== resetConfirm) {
      Swal.fire({
        icon: "warning",
        title: "Password Mismatch",
        text: "New password and confirm password must be same.",
        confirmButtonColor: "#b8860b",
      });
      return;
    }

    setLoading(true);

    const res = await fetch(`${BASE}/reset_password.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp, new_password: newPassword }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      await Swal.fire({
        icon: "success",
        title: "Password Changed!",
        text: "Now you can login with your new password.",
        confirmButtonColor: "#b8860b",
      });

      setMode("auth");
      setTab("login");
      setPassword("");
      setNewPassword("");
      setResetConfirm("");
      setOtp("");
    } else {
      Swal.fire({
        icon: "error",
        title: "Reset Failed",
        text: data.message || "Something went wrong",
        confirmButtonColor: "#b8860b",
      });
    }
  };

  return (
    <>
      <PageHero title="Welcome" subtitle="Sign in or create your account." />

      <section className="py-12">
        <div className="max-w-md mx-auto px-5">
          <div className="bg-card border rounded-3xl p-8 shadow-[var(--shadow-soft)]">
            {mode === "auth" && (
              <>
                <div className="flex bg-muted rounded-full p-1 mb-6">
                  {(["login", "register"] as const).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setTab(t)}
                      className={`flex-1 py-2 rounded-full text-sm font-medium capitalize transition ${
                        tab === t ? "btn-gold" : ""
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <form onSubmit={submit} className="space-y-3">
                  {tab === "register" && (
                    <input
                      required
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border bg-background"
                    />
                  )}

                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border bg-background"
                  />

                  {tab === "register" && (
                    <input
                      required
                      placeholder="Phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border bg-background"
                    />
                  )}

                  <input
                    required
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border bg-background"
                  />

                  {tab === "register" && (
                    <>
                      <input
                        required
                        type="password"
                        placeholder="Confirm password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border bg-background"
                      />

                      <div className="flex gap-2">
                        {(["client", "stylist"] as const).map((r) => (
                          <button
                            type="button"
                            key={r}
                            onClick={() => setRole(r)}
                            className={`flex-1 py-2 rounded-xl text-sm capitalize ${
                              role === r ? "btn-gold" : "bg-muted"
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {tab === "login" && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => setMode("forgot")}
                        className="text-xs text-accent hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  <button
                    disabled={loading}
                    className="w-full btn-gold rounded-full py-3 font-semibold disabled:opacity-60"
                  >
                    {loading
                      ? "Please wait..."
                      : tab === "login"
                      ? "Sign in"
                      : "Create account"}
                  </button>
                </form>
              </>
            )}

            {mode === "forgot" && (
              <form onSubmit={sendOtp} className="space-y-4">
                <h2 className="text-2xl font-bold text-center">Forgot Password</h2>
                <p className="text-sm text-muted-foreground text-center">
                  Enter your email to receive OTP.
                </p>

                <input
                  required
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border bg-background"
                />

                <button disabled={loading} className="w-full btn-gold rounded-full py-3 font-semibold">
                  {loading ? "Sending OTP..." : "Send OTP"}
                </button>

                <button
                  type="button"
                  onClick={() => setMode("auth")}
                  className="w-full text-sm text-muted-foreground"
                >
                  Back to login
                </button>
              </form>
            )}

            {mode === "otp" && (
              <form onSubmit={verifyOtp} className="space-y-4">
                <h2 className="text-2xl font-bold text-center">Verify OTP</h2>

                <input
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border bg-background text-center tracking-[6px]"
                />

                <button disabled={loading} className="w-full btn-gold rounded-full py-3 font-semibold">
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </form>
            )}

            {mode === "reset" && (
              <form onSubmit={resetPassword} className="space-y-4">
                <h2 className="text-2xl font-bold text-center">New Password</h2>

                <input
                  required
                  type="password"
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border bg-background"
                />

                <input
                  required
                  type="password"
                  placeholder="Confirm new password"
                  value={resetConfirm}
                  onChange={(e) => setResetConfirm(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border bg-background"
                />

                <button disabled={loading} className="w-full btn-gold rounded-full py-3 font-semibold">
                  {loading ? "Updating..." : "Reset Password"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}