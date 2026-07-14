import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import Swal from "sweetalert2";
import {
  Search,
  XCircle,
  CalendarCheck,
  Clock,
  CheckCircle,
  Ban,
} from "lucide-react";

export const Route = createFileRoute("/client/my-appointments")({
  component: MyAppointments,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

function MyAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const loadAppointments = () => {
    if (!user?.id) return;

    fetch(`${BASE}/client/get_my_appointments.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: user.id }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setAppointments(data.appointments || []);
      });
  };

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const cancelAppointment = async (id: number) => {
    const result = await Swal.fire({
      title: "Cancel Appointment?",
      text: "Are you sure you want to cancel this appointment?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d8a04d",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Cancel",
    });

    if (!result.isConfirmed) return;

    const res = await fetch(`${BASE}/client/cancel_appointment.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointment_id: id, client_id: user?.id }),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Cancelled",
        text: "Appointment cancelled successfully.",
        confirmButtonColor: "#d8a04d",
      });

      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "Cancelled" } : a))
      );
    } else {
      Swal.fire("Error", data.message || "Cancel failed", "error");
    }
  };

  const filteredAppointments = appointments.filter((a) =>
    `${a.service_name} ${a.stylist_name || ""} ${a.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const total = appointments.length;
  const pending = appointments.filter((a) => a.status === "Pending").length;
  const completed = appointments.filter((a) => a.status === "Completed").length;
  const cancelled = appointments.filter((a) => a.status === "Cancelled").length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <p className="text-sm text-[#d8a04d] font-medium">
          Appointment History
        </p>
        <h2 className="font-display text-4xl text-primary mt-1">
          My Appointments
        </h2>
        <p className="text-muted-foreground mt-2">
          View, search and manage all your salon appointments.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Total" value={total} icon={CalendarCheck} />
        <Card title="Pending" value={pending} icon={Clock} />
        <Card title="Completed" value={completed} icon={CheckCircle} />
        <Card title="Cancelled" value={cancelled} icon={Ban} />
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm">
        <div className="relative mb-5">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by service, stylist or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-full py-3 pl-12 pr-4 bg-background outline-none"
          />
        </div>

        <div className="overflow-x-auto border rounded-2xl">
          <table className="w-full text-sm">
            <thead className="bg-[#fbefe8]">
              <tr>
                <th className="text-left p-4">Service</th>
                <th className="text-left p-4">Stylist</th>
                <th className="text-left p-4">Date</th>
                <th className="text-left p-4">Time</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-muted-foreground">
                    📅 No appointments found.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((a) => (
                  <tr
                    key={a.id}
                    className="border-t hover:bg-[#fcf7f2] transition"
                  >
                    <td className="p-4 font-medium text-primary">
                      {a.service_name}
                    </td>
                    <td className="p-4">{a.stylist_name || "No stylist"}</td>
                    <td className="p-4">{a.appointment_date}</td>
                    <td className="p-4">{a.appointment_time}</td>
                    <td className="p-4">
                      <span
                        className={`px-4 py-1 rounded-full text-xs font-medium border ${badgeClass(
                          a.status
                        )}`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="p-4">
                      {a.status !== "Completed" && a.status !== "Cancelled" ? (
                        <button
                          onClick={() => cancelAppointment(a.id)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 hover:-translate-y-0.5 transition-all"
                        >
                          <XCircle size={16} />
                          Cancel
                        </button>
                      ) : (
                        <span className="text-gray-400 text-sm">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value, icon: Icon }: any) {
  return (
    <div className="bg-white border rounded-3xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
      <div className="w-12 h-12 rounded-2xl bg-[#fbefe8] ring-4 ring-[#fff8f1] flex items-center justify-center mb-5">
        <Icon className="w-7 h-7 text-[#d8a04d]" />
      </div>
      <p className="text-muted-foreground text-sm">{title}</p>
      <h3 className="font-display text-5xl font-bold text-primary mt-2">
        {value}
      </h3>
    </div>
  );
}

function badgeClass(status: string) {
  if (status === "Completed")
    return "bg-green-100 text-green-700 border-green-300";
  if (status === "Cancelled")
    return "bg-red-100 text-red-700 border-red-300";
  if (status === "Pending")
    return "bg-yellow-100 text-yellow-700 border-yellow-300";
  return "bg-blue-100 text-blue-700 border-blue-300";
}