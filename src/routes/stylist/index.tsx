import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  CheckCircle,
  BadgeCheck,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/stylist/")({
  component: StylistDashboard,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

function StylistDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalAppointments: 0,
    pendingAppointments: 0,
    approvedAppointments: 0,
    completedAppointments: 0,
  });

  useEffect(() => {
    if (!user?.stylist_id) return;

    fetch(`${BASE}/stylist/dashboard.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stylist_id: user.stylist_id }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setStats(data);
      });
  }, [user]);

  const cards = [
    {
      title: "Total Appointments",
      value: stats.totalAppointments,
      icon: Calendar,
      text: "All assigned bookings",
    },
    {
      title: "Pending",
      value: stats.pendingAppointments,
      icon: Clock,
      text: "Waiting for action",
    },
    {
      title: "Approved",
      value: stats.approvedAppointments,
      icon: BadgeCheck,
      text: "Confirmed bookings",
    },
    {
      title: "Completed",
      value: stats.completedAppointments,
      icon: CheckCircle,
      text: "Finished services",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <p className="text-sm text-[#d8a04d] font-medium">
  Stylist Dashboard
</p>

<h2 className="font-display text-4xl text-primary mt-1">
  Today&apos;s Performance
</h2>

<p className="text-muted-foreground mt-2">
  Here is an overview of your assigned appointments.
</p>
          </div>

          <Link
            to="/stylist/appointments"
            className="inline-flex items-center gap-2 bg-[#5a3049] text-white px-5 py-3 rounded-full"
          >
            Manage Appointments
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white border rounded-3xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#fbefe8] ring-4 ring-[#fff8f1] flex items-center justify-center mb-5">
              <card.icon className="w-7 h-7 text-[#d8a04d]" />
            </div>

            <p className="text-muted-foreground text-sm">{card.title}</p>

            <h3 className="font-display text-5xl font-bold text-primary mt-2">
  {card.value}
</h3>

            <p className="text-xs text-muted-foreground mt-2">
              {card.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}