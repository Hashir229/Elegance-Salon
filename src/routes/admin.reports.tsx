import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Download, Calendar, CreditCard, Package, Wallet, Filter } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export const Route = createFileRoute("/admin/reports")({ component: Reports });

interface RevenueChartItem {
  date: string;
  revenue: number;
}

interface AppointmentStatusItem {
  status: string;
  total: number;
}

function Reports() {
  const [summary, setSummary] = useState({
    revenue: 0,
    appointments: 0,
    payments: 0,
    lowStock: 0,
  });

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [revenueChart, setRevenueChart] = useState<RevenueChartItem[]>([]);
  const [appointmentStatusChart, setAppointmentStatusChart] = useState<AppointmentStatusItem[]>([]);

  const fetchReports = async (from = "", to = "") => {
    let url =
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/reports.php";

    if (from && to) {
      url += `?from=${from}&to=${to}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    if (data.success) {
      setSummary(data.summary);
      setRevenueChart(data.revenueChart);
      setAppointmentStatusChart(data.appointmentStatusChart);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleFilter = () => {
  if (!fromDate || !toDate) {
    Swal.fire({
      icon: "warning",
      title: "Select Date Range",
      text: "Please select both From and To dates.",
      confirmButtonColor: "#d8a04d",
    });
    return;
  }

  if (fromDate > toDate) {
    Swal.fire({
      icon: "error",
      title: "Invalid Dates",
      text: "From date cannot be greater than To date.",
      confirmButtonColor: "#d8a04d",
    });
    return;
  }

  fetchReports(fromDate, toDate);

  Swal.fire({
    icon: "success",
    title: "Report Generated",
    text: "Reports filtered successfully.",
    timer: 1400,
    showConfirmButton: false,
  });
};

  const handleReset = () => {
  setFromDate("");
  setToDate("");

  fetchReports();

  Swal.fire({
    icon: "success",
    title: "Reset Complete",
    text: "Showing all reports.",
    timer: 1300,
    showConfirmButton: false,
  });
};

  const handleExport = () => {
    const rows = [
      ["Report Type", "Value"],
      ["Total Revenue", `Rs. ${summary.revenue}`],
      ["Appointments", summary.appointments],
      ["Payments", summary.payments],
      ["Low Stock", summary.lowStock],
    ];
    Swal.fire({
  icon: "success",
  title: "CSV Downloaded",
  text: "Report exported successfully.",
  confirmButtonColor: "#d8a04d",
});

    const csvContent =
      "data:text/csv;charset=utf-8," +
      rows.map((row) => row.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "salon_reports.csv";
    link.click();
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-4xl text-primary">Reports & Analytics</h2>
            <p className="text-sm text-muted-foreground">
              Filter reports by date range and export summary.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="block px-4 py-2 border rounded-xl bg-background min-w-[190px]"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="block px-4 py-2 border rounded-xl bg-background min-w-[190px]"
            />
          </div>

          <button
            onClick={handleFilter}
            className="border rounded-full px-5 py-2 text-sm font-semibold flex items-center gap-2 hover:bg-[#fbefe8] hover:-translate-y-0.5 transition-all"
          >
            <Filter className="w-4 h-4" /> Apply Filter
          </button>

          <button
            onClick={handleReset}
            className="border rounded-full px-5 py-2 text-sm font-semibold hover:bg-[#fbefe8] hover:-translate-y-0.5 transition-all"
          >
            Reset
          </button>

          <button
            onClick={handleExport}
            className="btn-gold rounded-full px-5 py-2 text-sm font-semibold flex items-center gap-2 ml-auto"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-2 hover:border-[#d8a04d] transition-all duration-300 cursor-pointer">
          <Wallet className="w-5 h-5 text-accent mb-3" />
          <p className="text-sm text-muted-foreground">Total Revenue</p>
          <h3 className="font-display text-2xl text-primary">Rs. {summary.revenue}</h3>
        </div>

        <div className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-2 hover:border-[#d8a04d] transition-all duration-300 cursor-pointer">
          <Calendar className="w-5 h-5 text-accent mb-3" />
          <p className="text-sm text-muted-foreground">Appointments</p>
          <h3 className="font-display text-2xl text-primary">{summary.appointments}</h3>
        </div>

        <div className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-2 hover:border-[#d8a04d] transition-all duration-300 cursor-pointer">
          <CreditCard className="w-5 h-5 text-accent mb-3" />
          <p className="text-sm text-muted-foreground">Payments</p>
          <h3 className="font-display text-2xl text-primary">{summary.payments}</h3>
        </div>

        <div className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-2 hover:border-[#d8a04d] transition-all duration-300 cursor-pointer">
          <Package className="w-5 h-5 text-accent mb-3" />
          <p className="text-sm text-muted-foreground">Low Stock</p>
          <h3 className="font-display text-2xl text-primary">{summary.lowStock}</h3>
        </div>
      </div>

      <div className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300">
        <h3 className="font-display text-lg text-primary mb-1">Revenue Overview</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Paid payment revenue based on selected date range.
        </p>

        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={revenueChart}>
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D4AF37" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#D4AF37" stopOpacity={0} />
              </linearGradient>
            </defs>

            <XAxis dataKey="date" stroke="#7B4F6B" />
            <YAxis stroke="#7B4F6B" />
            <Tooltip />

            <Area dataKey="revenue" stroke="#C9956C" strokeWidth={2} fill="url(#g)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300">
        <h3 className="font-display text-lg text-primary mb-1">
          Appointment Status Report
        </h3>
        <p className="text-sm text-muted-foreground mb-5">
          Breakdown of appointments by current status.
        </p>

        <div className="space-y-4">
          {appointmentStatusChart.length === 0 ? (
            <p className="text-sm text-muted-foreground">No appointment data found.</p>
          ) : (
            appointmentStatusChart.map((item) => (
              <div key={item.status} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-primary">{item.status}</span>
                  <span className="text-accent font-semibold">{item.total}</span>
                </div>

                <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#d8a04d] to-[#b67b4a] transition-all duration-700"
                    style={{
                      width: `${(item.total / Number(summary.appointments || 1)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}