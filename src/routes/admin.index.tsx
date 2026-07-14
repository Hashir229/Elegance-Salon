import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Calendar,
  Users,
  DollarSign,
  AlertTriangle,

} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export const Route = createFileRoute("/admin/")({
  component: Dashboard,
});

interface WeeklyItem {
  day: string;
  total: number;
}

interface RevenueItem {
  month: string;
  revenue: number;
}

interface ServiceItem {
  name: string;
  value: number;
}

const colors = ["#C9956C", "#7B4F6B", "#D4AF37", "#F4C2C2", "#9B6B8F"];

function Dashboard() {
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalClients: 0,
    lowStockItems: 0,
    revenue: 0,
  });

  const [weeklyAppointments, setWeeklyAppointments] = useState<WeeklyItem[]>([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState<RevenueItem[]>([]);
  const [popularServices, setPopularServices] = useState<ServiceItem[]>([]);

  useEffect(() => {
    fetch(
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/dashboard.php"
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStats({
            todayAppointments: Number(data.todayAppointments),
            totalClients: Number(data.totalClients),
            lowStockItems: Number(data.lowStockItems),
            revenue: Number(data.revenue),
          });

          setWeeklyAppointments(data.weeklyAppointments || []);
          setMonthlyRevenue(data.monthlyRevenue || []);
          setPopularServices(data.popularServices || []);
        }
      })
      .catch((err) => console.error("Dashboard Error:", err));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl text-primary">
          Welcome Back, Admin 👋
        </h2>
        <p className="text-muted-foreground mt-1">
          Manage appointments, staff, payments and monitor salon performance.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            i: Calendar,
            l: "Total Appointments",
            v: stats.todayAppointments,
            c: "from-accent to-rose-gold",
          },
          {
            i: Users,
            l: "Total Clients",
            v: stats.totalClients,
            c: "from-primary to-mauve",
          },
          {
            i: DollarSign,
            l: "Paid Revenue",
            v: `Rs. ${Number(stats.revenue).toLocaleString("en-PK", {
              minimumFractionDigits: 2,
            })}`,
            c: "from-gold to-accent",
          },
          {
            i: AlertTriangle,
            l: "Low Stock Items",
            v: stats.lowStockItems,
            c: "from-destructive to-rose-gold",
          },
        ].map((s) => (
          <div key={s.l} className="bg-card rounded-2xl p-5 border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div
              className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.c} grid place-items-center text-white mb-3`}
            >
              <s.i className="w-5 h-5" />
            </div>

            <div className="text-xs text-muted-foreground">{s.l}</div>

            <div className="font-display text-3xl text-primary mt-1">
              {s.v}
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="bg-card rounded-2xl p-5 border lg:col-span-2">
          <h3 className="font-display text-lg text-primary mb-1">
            Weekly Appointments
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
  Overview of appointments scheduled throughout the week.
</p>
         

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weeklyAppointments}>
              <XAxis dataKey="day" stroke="#7B4F6B" />
              <YAxis stroke="#7B4F6B" />
              <Tooltip />
              <Bar dataKey="total" fill="#C9956C" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-2xl p-6 border shadow-sm hover:shadow-lg transition-all duration-300">
          <h3 className="font-display text-lg text-primary mb-1">
            Popular Services
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
  Most frequently booked salon services.
</p>
         

          {popularServices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No service data found.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={popularServices}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                >
                  {popularServices.map((_, i) => (
                    <Cell key={i} fill={colors[i % colors.length]} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-card rounded-2xl p-6 border shadow-sm hover:shadow-lg transition-all duration-300">
        <h3 className="font-display text-lg text-primary mb-1">
          Revenue Trend
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
  Monthly paid revenue performance analysis.
</p>
        

        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={monthlyRevenue}>
            <XAxis dataKey="month" stroke="#7B4F6B" />
            <YAxis stroke="#7B4F6B" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#D4AF37"
              strokeWidth={3}
              dot={{ fill: "#C9956C", r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}