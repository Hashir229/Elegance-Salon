import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Edit,
  CalendarCheck,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import Swal from "sweetalert2";

export const Route = createFileRoute("/receptionist/appointments")({
  component: ReceptionistAppointments,
});

type Appointment = {
  id: number;
  stylist_id: number;
  client_name: string;
  stylist_name: string;
  service_name: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
};

type Client = {
  id: number;
  name: string;
};

type Stylist = {
  id: number;
  name: string;
};

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin";

function ReceptionistAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [search, setSearch] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  const [newAppointment, setNewAppointment] = useState({
    client_id: "",
    stylist_id: "",
    service_name: "",
    appointment_date: "",
    appointment_time: "",
    status: "Pending",
  });

  const fetchAppointments = async () => {
    const res = await fetch(`${BASE}/get_appointment.php`);
    const data = await res.json();
    if (data.success) setAppointments(data.appointments || []);
  };

  const fetchClients = async () => {
    const res = await fetch(`${BASE}/get_clients.php`);
    const data = await res.json();
    if (data.success) setClients(data.clients || []);
  };

  const fetchStylists = async () => {
    const res = await fetch(`${BASE}/get_stylists.php`);
    const data = await res.json();
    if (data.success) setStylists(data.stylists || []);
  };

  useEffect(() => {
    fetchAppointments();
    fetchClients();
    fetchStylists();
  }, []);

  const addAppointment = async () => {
    if (
      !newAppointment.client_id ||
      !newAppointment.stylist_id ||
      !newAppointment.service_name ||
      !newAppointment.appointment_date ||
      !newAppointment.appointment_time
    ) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all required fields.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const today = new Date().toISOString().split("T")[0];

    if (newAppointment.appointment_date < today) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Date",
        text: "You cannot book an appointment for a past date.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const res = await fetch(`${BASE}/add_appointment.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAppointment),
    });

    const data = await res.json();

    if (data.success) {
      setShowAddModal(false);
      setNewAppointment({
        client_id: "",
        stylist_id: "",
        service_name: "",
        appointment_date: "",
        appointment_time: "",
        status: "Pending",
      });

      Swal.fire({
        icon: "success",
        title: "Appointment Added",
        text: "Appointment added successfully.",
        confirmButtonColor: "#d8a04d",
      });

      fetchAppointments();
    } else {
      Swal.fire({
        icon: "error",
        title: "Add Failed",
        text: data.message || "Appointment add failed",
        confirmButtonColor: "#d8a04d",
      });
    }
  };

  const updateAppointment = async () => {
    if (!selectedAppointment) return;

    if (
      !selectedAppointment.stylist_id ||
      !selectedAppointment.service_name ||
      !selectedAppointment.appointment_date ||
      !selectedAppointment.appointment_time
    ) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all required fields.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const res = await fetch(`${BASE}/update_appointment.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selectedAppointment.id,
        stylist_id: selectedAppointment.stylist_id,
        service_name: selectedAppointment.service_name,
        appointment_date: selectedAppointment.appointment_date,
        appointment_time: selectedAppointment.appointment_time,
        status: selectedAppointment.status,
      }),
    });

    const data = await res.json();

    if (data.success) {
      setShowEditModal(false);
      setSelectedAppointment(null);

      Swal.fire({
        icon: "success",
        title: "Appointment Updated",
        text: "Appointment updated successfully.",
        confirmButtonColor: "#d8a04d",
      });

      fetchAppointments();
    } else {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: data.message || "Appointment update failed",
        confirmButtonColor: "#d8a04d",
      });
    }
  };

  const filteredAppointments = appointments.filter((a) =>
    `${a.client_name} ${a.service_name} ${a.stylist_name} ${a.status}`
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-sm text-[#d8a04d] font-medium">
              Receptionist Panel
            </p>

            <h1 className="font-display text-4xl text-primary mt-1">
              Manage Appointments
            </h1>

            <p className="text-muted-foreground mt-2">
              Add, edit, search and update appointment status.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 bg-[#5a3049] text-white px-6 py-3 rounded-full hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
          >
            <Plus size={18} />
            Add Appointment
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Total" value={total} icon={CalendarCheck} />
        <Card title="Pending" value={pending} icon={Clock} />
        <Card title="Completed" value={completed} icon={CheckCircle} />
        <Card title="Cancelled" value={cancelled} icon={XCircle} />
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm">
        <div className="relative mb-5">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client, service, stylist or status..."
            className="w-full border rounded-full py-3 pl-12 pr-4 outline-none bg-background"
          />
        </div>

        <div className="overflow-x-auto border rounded-2xl">
          <table className="w-full text-sm">
            <thead className="bg-[#fbefe8]">
              <tr>
                <th className="text-left p-4">ID</th>
                <th className="text-left p-4">Client</th>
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
                  <td
                    colSpan={8}
                    className="text-center py-10 text-muted-foreground"
                  >
                    📅 No appointments found.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((a) => (
                  <tr
                    key={a.id}
                    className="border-t hover:bg-[#fcf7f2] transition"
                  >
                    <td className="p-4">{a.id}</td>
                    <td className="p-4 font-medium text-primary">
                      {a.client_name}
                    </td>
                    <td className="p-4">{a.service_name}</td>
                    <td className="p-4">{a.stylist_name}</td>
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
                      <button
                        onClick={() => {
                          setSelectedAppointment(a);
                          setShowEditModal(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fbefe8] text-[#5a3049] hover:bg-[#f4dfcf] transition"
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <Modal title="Add Appointment">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={newAppointment.client_id}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  client_id: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            >
              <option value="">Select Client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={newAppointment.stylist_id}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  stylist_id: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            >
              <option value="">Select Stylist</option>
              {stylists.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <input
              placeholder="Service name"
              value={newAppointment.service_name}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  service_name: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            />

            <input
              type="date"
              value={newAppointment.appointment_date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  appointment_date: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            />

            <input
              type="time"
              value={newAppointment.appointment_time}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  appointment_time: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            />

            <select
              value={newAppointment.status}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  status: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            >
              <option>Pending</option>
              <option>Approved</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setShowAddModal(false)}
              className="px-5 py-3 rounded-full border hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              onClick={addAppointment}
              className="px-5 py-3 rounded-full bg-[#d8a04d] text-white hover:shadow-lg"
            >
              Save Appointment
            </button>
          </div>
        </Modal>
      )}

      {showEditModal && selectedAppointment && (
        <Modal title="Edit Appointment">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              value={selectedAppointment.client_name}
              disabled
              className="border rounded-xl px-4 py-3 bg-gray-100"
            />

            <select
              value={selectedAppointment.stylist_id}
              onChange={(e) =>
                setSelectedAppointment({
                  ...selectedAppointment,
                  stylist_id: Number(e.target.value),
                })
              }
              className="border rounded-xl px-4 py-3"
            >
              {stylists.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <input
              value={selectedAppointment.service_name}
              onChange={(e) =>
                setSelectedAppointment({
                  ...selectedAppointment,
                  service_name: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            />

            <input
              type="date"
              value={selectedAppointment.appointment_date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) =>
                setSelectedAppointment({
                  ...selectedAppointment,
                  appointment_date: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            />

            <input
              type="time"
              value={selectedAppointment.appointment_time}
              onChange={(e) =>
                setSelectedAppointment({
                  ...selectedAppointment,
                  appointment_time: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            />

            <select
              value={selectedAppointment.status}
              onChange={(e) =>
                setSelectedAppointment({
                  ...selectedAppointment,
                  status: e.target.value,
                })
              }
              className="border rounded-xl px-4 py-3"
            >
              <option>Pending</option>
              <option>Approved</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => {
                setShowEditModal(false);
                setSelectedAppointment(null);
              }}
              className="px-5 py-3 rounded-full border hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              onClick={updateAppointment}
              className="px-5 py-3 rounded-full bg-[#d8a04d] text-white hover:shadow-lg"
            >
              Save Changes
            </button>
          </div>
        </Modal>
      )}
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

function Modal({ title, children }: any) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl">
        <h2 className="text-3xl font-serif text-[#5a3049] mb-6">{title}</h2>
        {children}
      </div>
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