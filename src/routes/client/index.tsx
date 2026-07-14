import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Calendar, Clock, CheckCircle, CreditCard } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/client/")({
  component: ClientDashboard,
});

function ClientDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
    totalSpent: 0,
    recentAppointments: [] as any[],
  });

  useEffect(() => {
    if (!user?.id) return;

    fetch(
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/client/dashboard.php",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: user.id,
        }),
      }
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStats({
            totalAppointments: Number(data.totalAppointments),
            pendingAppointments: Number(data.pendingAppointments),
            completedAppointments: Number(data.completedAppointments),
            totalSpent: Number(data.totalSpent),
            recentAppointments: data.recentAppointments || [],
          });
        }
      })
      .catch((err) => console.error("Client Dashboard Error:", err));
  }, [user]);

  const cards = [
    {
      title: "My Appointments",
      value: stats.totalAppointments,
      icon: Calendar,
    },
    {
      title: "Pending",
      value: stats.pendingAppointments,
      icon: Clock,
    },
    {
      title: "Completed",
      value: stats.completedAppointments,
      icon: CheckCircle,
    },
    {
      title: "Total Spent",
      value: `Rs. ${stats.totalSpent}`,
      icon: CreditCard,
    },
  ];

  return (
    <div className="space-y-6">
      {/* <div>
        <h2 className="font-display text-3xl text-primary">
          Welcome, {user?.name} 👋
        </h2>
        <p className="text-muted-foreground">
          Manage your appointments and profile.
        </p>
      </div> */}

      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm mb-6">
  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
    <div>
      <p className="text-sm text-[#d8a04d] font-medium">
        Client Dashboard
      </p>

      <h2 className="font-display text-4xl text-primary mt-1">
        Your Beauty Journey ✨
      </h2>

      <p className="text-muted-foreground mt-2">
        Track your bookings, appointments and salon spending in one place.
      </p>
    </div>
  </div>
</div>

<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.title} className="bg-white border rounded-3xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-[#fbefe8] ring-4 ring-[#fff8f1] flex items-center justify-center mb-5">
  <card.icon className="w-7 h-7 text-[#d8a04d]" />
</div>
            <div className="text-sm text-muted-foreground">{card.title}</div>
            <div className="font-display text-5xl font-bold text-primary mt-2">
  {card.value}
</div>
          </div>
        ))}
      </div>

      <div className="bg-white border rounded-3xl p-7 shadow-sm">
        <h3 className="font-display text-xl text-primary mb-4">
          Recent Appointments
        </h3>

        {stats.recentAppointments.length === 0 ? (
          <p className="text-muted-foreground">No appointments found.</p>
        ) : (
          <div className="space-y-3">
            {stats.recentAppointments.map((a) => (
              <div
  key={a.id}
  className="border rounded-2xl p-5 flex justify-between items-center hover:bg-[#fcf7f2] transition"
>
                <div>
                  <div className="font-semibold">{a.service_name}</div>
                  <div className="text-sm text-muted-foreground">
                    {a.stylist_name || "No stylist"} • {a.appointment_date} • {a.appointment_time}
                  </div>
                </div>

                <span
  className={`text-sm px-4 py-1 rounded-full border ${
    a.status === "Completed"
      ? "bg-green-100 text-green-700 border-green-300"
      : a.status === "Pending"
      ? "bg-yellow-100 text-yellow-700 border-yellow-300"
      : "bg-blue-100 text-blue-700 border-blue-300"
  }`}
>
  {a.status}
</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}