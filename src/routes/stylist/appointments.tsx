import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useAuth } from "@/lib/auth-context";
import { CalendarCheck, Clock, BadgeCheck, CheckCircle, Search } from "lucide-react";

export const Route = createFileRoute("/stylist/appointments")({
  component: StylistAppointments,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

function StylistAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const loadAppointments = () => {
    if (!user?.stylist_id) return;

    fetch(`${BASE}/stylist/get_my_appointments.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stylist_id: user.stylist_id }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setAppointments(data.appointments || []);
      });
  };

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const updateStatus = async (appointmentId: number, status: string) => {
    const confirm = await Swal.fire({
      title: "Update appointment?",
      text: `Change status to ${status}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, update",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d8a04d",
    });

    if (!confirm.isConfirmed) return;

    const res = await fetch(`${BASE}/stylist/update_status.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointment_id: appointmentId, status }),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Success",
        text: `Appointment ${status} successfully.`,
        confirmButtonColor: "#d8a04d",
      });
      loadAppointments();
    } else {
      Swal.fire("Error", data.message || "Status update failed", "error");
    }
  };

  const filteredAppointments = appointments.filter((a) =>
    `${a.client_name} ${a.service_name} ${a.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const total = appointments.length;
  const pending = appointments.filter((a) => a.status === "Pending").length;
  const approved = appointments.filter((a) => a.status === "Approved").length;
  const completed = appointments.filter((a) => a.status === "Completed").length;

  return (
    <div className="space-y-6">

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Total" value={total} icon={CalendarCheck} />
        <Card title="Pending" value={pending} icon={Clock} />
        <Card title="Approved" value={approved} icon={BadgeCheck} />
        <Card title="Completed" value={completed} icon={CheckCircle} />
      </div>

      <div className="bg-card border rounded-3xl p-5 shadow-sm">
        <div className="relative mb-5">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client, service or status..."
            className="w-full border rounded-full py-3 pl-12 pr-4 outline-none bg-background"
          />
        </div>

        <div className="overflow-x-auto border rounded-2xl">
          <table className="w-full text-sm">
            <thead className="bg-[#fbefe8]">
              <tr>
                <th className="text-left p-4">Client</th>
                <th className="text-left p-4">Service</th>
                <th className="text-left p-4">Date</th>
                <th className="text-left p-4">Time</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Update</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-muted-foreground">
                    📅 No appointments assigned yet.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((a) => (
                  <tr key={a.id} className="border-t hover:bg-[#fcf7f2] transition">
                    <td className="p-4 font-medium">{a.client_name}</td>
                    <td className="p-4">{a.service_name}</td>
                    <td className="p-4">{a.appointment_date}</td>
                    <td className="p-4">{a.appointment_time}</td>
                    <td className="p-4">
                      <span className={`px-4 py-1 rounded-full text-xs font-medium border ${badgeClass(a.status)}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        value={a.status}
                        onChange={(e) => updateStatus(a.id, e.target.value)}
                        disabled={a.status === "Completed"}
                        className="rounded-xl border px-4 py-2 bg-white shadow-sm focus:ring-2 focus:ring-[#d8a04d] outline-none disabled:bg-muted"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Completed">Completed</option>
                      </select>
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
    <div className="bg-card border rounded-3xl p-5 shadow-sm">
      <Icon className="w-8 h-8 text-[#d8a04d] mb-4" />
      <p className="text-muted-foreground">{title}</p>
      <h3 className="font-display text-3xl text-primary">{value}</h3>
    </div>
  );
}

function badgeClass(status: string) {
  if (status === "Completed") return "bg-green-100 text-green-700 border-green-300";
  if (status === "Approved") return "bg-blue-100 text-blue-700 border-blue-300";
  return "bg-yellow-100 text-yellow-700 border-yellow-300";
}