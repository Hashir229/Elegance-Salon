
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export const Route = createFileRoute("/admin/appointments")({
  component: AdminAppointments,
});

const statusStyle: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Approved: "bg-green-100 text-green-700",
  Completed: "bg-blue-100 text-blue-700",
  Cancelled: "bg-red-100 text-red-700",
};

function AdminAppointments() {
  console.log("Admin Appointments Page Loaded");
  interface Appointment {
    id: number;
    stylist_id: number;
    client_name: string;
    stylist_name: string;
    service_name: string;
    appointment_date: string;
    appointment_time: string;
    status: string;
    created_at: string;
  }

  // Core Data States
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [stylists, setStylists] = useState<any[]>([]);

  // Modals Visibility States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form States
  const [newAppointment, setNewAppointment] = useState({
    client_id: "",
    stylist_id: "",
    service_name: "",
    appointment_date: "",
    appointment_time: "",
    status: "Pending",
  });

  const [editAppointment, setEditAppointment] = useState({
    id: 0,
    stylist_id: 0,
    service_name: "",
    appointment_date: "",
    appointment_time: "",
    status: "",
  });

  // Added Console Log after states
  console.log("Appointments State:", appointments);

  // Load Appointments, Clients, and Stylists
  useEffect(() => {
    fetch(
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/get_appointment.php"
    )
      .then((res) => res.json())
      .then((data) => {
        console.log("FULL RESPONSE", data);
        console.log("Appointments Array", data.appointments);

        if (data.success) {
          console.log("API DATA:", data.appointments);
          setAppointments(data.appointments);
        }
      })
      .catch((err) => console.error(err));

    // Fetch Clients
    fetch(
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/get_clients.php"
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setClients(data.clients);
        }
      })
      .catch((err) => console.error(err));

    // Fetch Stylists
    fetch(
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/get_stylists.php"
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStylists(data.stylists);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  // Add Appointment Function
  const addAppointment = async () => {
    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/add_appointment.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newAppointment),
        }
      );

      const data = await res.json();
      if (data.success) {
        Swal.fire({
  icon: "success",
  title: "Appointment Added",
  text: "Appointment has been added successfully.",
  confirmButtonColor: "#b8860b",
});
                setShowEditModal(false);

        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } else {
        Swal.fire({
  icon: "error",
  title: "Add Failed",
  text: data.message,
  confirmButtonColor: "#b8860b",
});
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
  icon: "error",
  title: "Server Error",
  text: "Failed to add appointment.",
  confirmButtonColor: "#b8860b",
});
    }
  };

  // Delete Appointment Function
  const deleteAppointment = async (id: number) => {
    const result = await Swal.fire({
  icon: "warning",
  title: "Delete Appointment?",
  text: "This action cannot be undone.",
  showCancelButton: true,
  confirmButtonText: "Yes, delete",
  cancelButtonText: "Cancel",
  confirmButtonColor: "#dc2626",
  cancelButtonColor: "#6b7280",
});

if (!result.isConfirmed) return;

    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/delete_appointment.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id }),
        }
      );

      const data = await res.json();
      if (data.success) {
        setAppointments((prev) =>
          prev.filter((a) => Number(a.id) !== Number(id))
        );
        Swal.fire({
  icon: "success",
  title: "Deleted!",
  text: "Appointment deleted successfully.",
  confirmButtonColor: "#b8860b",
});
      } else {
        Swal.fire({
  icon: "error",
  title: "Delete Failed",
  text: data.message,
  confirmButtonColor: "#b8860b",
});
      }
        } catch (error) {
      console.error(error);

      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Failed to delete appointment.",
        confirmButtonColor: "#b8860b",
      });
    }
  };

  // Save Edit Function
  const saveEdit = async () => {
    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/update_appointment.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editAppointment),
        }
      );

      const data = await res.json();
      if (data.success) {
       Swal.fire({
  icon: "success",
  title: "Appointment Updated",
  text: "Appointment has been updated successfully.",
  confirmButtonColor: "#b8860b",
});
                setShowAddModal(false);

        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } else {
        Swal.fire({
  icon: "error",
  title: "Update Failed",
  text: data.message,
  confirmButtonColor: "#b8860b",
});
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
  icon: "error",
  title: "Server Error",
  text: "Unable to update appointment.",
  confirmButtonColor: "#b8860b",
});
    }
  };
  const updateStatus = async (appointment: Appointment, newStatus: string) => {
    const result = await Swal.fire({
      icon: "question",
      title: "Update Status?",
      text: `Change appointment status to ${newStatus}?`,
      showCancelButton: true,
      confirmButtonText: "Yes, update",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#b8860b",
      cancelButtonColor: "#6b7280",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/update_appointment.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: appointment.id,
            stylist_id: appointment.stylist_id,
            service_name: appointment.service_name,
            appointment_date: appointment.appointment_date,
            appointment_time: appointment.appointment_time,
            status: newStatus,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        setAppointments((prev) =>
          prev.map((a) =>
            Number(a.id) === Number(appointment.id)
              ? { ...a, status: newStatus }
              : a
          )
        );

        Swal.fire({
          icon: "success",
          title: "Status Updated!",
          text: `Appointment marked as ${newStatus}.`,
          confirmButtonColor: "#b8860b",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: data.message || "Status could not be updated.",
          confirmButtonColor: "#b8860b",
        });
      }
    } catch {
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Unable to connect to backend.",
        confirmButtonColor: "#b8860b",
      });
    }
  };

  return (
    <div className="bg-card rounded-2xl border p-5">
      {/* Header Section with Add Appointment Button */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="font-display text-2xl text-primary">Appointments</h2>
          <span className="text-xs text-muted-foreground">
            Total Appointments: {appointments.length}
          </span>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="btn-gold px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
        >
          Add Appointment
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground border-b">
            <tr>
              {["ID", "Client", "Service", "Stylist", "Date", "Time", "Status", "Actions"].map((h) => (
                <th key={h} className="py-3 px-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {appointments && appointments.length > 0 ? (
              appointments.map((a) => (
                <tr key={a.id} className="border-b hover:bg-muted/30">
                  <td className="py-3 px-2 font-mono text-xs">{a.id}</td>
                  <td className="py-3 px-2 font-medium">{a.client_name}</td>
                  <td className="py-3 px-2">{a.service_name}</td>
                  <td className="py-3 px-2">{a.stylist_name}</td>
                  <td className="py-3 px-2">{a.appointment_date}</td>
                  <td className="py-3 px-2">{a.appointment_time}</td>
                  <td className="py-3 px-2">
                    <select
                      value={a.status}
                      onChange={(e) => updateStatus(a, e.target.value)}
                      className={`px-2.5 py-1 rounded-full text-xs border outline-none ${statusStyle[a.status] || "bg-gray-100 text-gray-700"
                        }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="py-3 px-2 flex gap-2">
                    <button
                      onClick={() => {
                        setEditAppointment({
                          id: Number(a.id),
                          stylist_id: Number(a.stylist_id),
                          service_name: a.service_name,
                          appointment_date: a.appointment_date,
                          appointment_time: a.appointment_time,
                          status: a.status,
                        });
                        setShowEditModal(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 text-xs cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteAppointment(Number(a.id))}
                      className="px-3 py-1 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 text-xs cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="text-center py-4 text-muted-foreground">
                  No appointments found or loading...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Appointment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[450px] space-y-3">
            <h3 className="text-xl font-bold">Add Appointment</h3>

            {/* Client Selection Dropdown */}
            <select
              value={newAppointment.client_id}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  client_id: e.target.value,
                })
              }
              className="w-full border p-2 rounded"
            >
              <option value="">Select Client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Stylist Selection Dropdown */}
            <select
              value={newAppointment.stylist_id}
              onChange={(e) =>
                setNewAppointment({
                  ...newAppointment,
                  stylist_id: e.target.value,
                })
              }
              className="w-full border p-2 rounded"
            >
              <option value="">Select Stylist</option>
              {stylists.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            {/* Service Input */}
            <input
              placeholder="Service Name"
              value={newAppointment.service_name}
              onChange={(e) => setNewAppointment({ ...newAppointment, service_name: e.target.value })}
              className="w-full border p-2 rounded"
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
  className="w-full border p-2 rounded"
/>

            <input
              type="time"
              value={newAppointment.appointment_time}
              onChange={(e) => setNewAppointment({ ...newAppointment, appointment_time: e.target.value })}
              className="w-full border p-2 rounded"
            />

            <select
              value={newAppointment.status}
              onChange={(e) => setNewAppointment({ ...newAppointment, status: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option>Pending</option>
              <option>Approved</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={addAppointment}
                className="btn-gold px-4 py-2 rounded cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Appointment Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[450px] space-y-3">
            <h3 className="text-xl font-bold">Edit Appointment</h3>

            <select
              value={editAppointment.stylist_id}
              onChange={(e) => setEditAppointment({ ...editAppointment, stylist_id: Number(e.target.value) })}
              className="w-full border p-2 rounded"
            >
              <option value="">Select Stylist</option>
              {stylists.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <input
              value={editAppointment.service_name}
              onChange={(e) => setEditAppointment({ ...editAppointment, service_name: e.target.value })}
              className="w-full border p-2 rounded"
            />

           <input
  type="date"
  value={editAppointment.appointment_date}
  min={new Date().toISOString().split("T")[0]}
  onChange={(e) =>
    setEditAppointment({
      ...editAppointment,
      appointment_date: e.target.value,
    })
  }
  className="w-full border p-2 rounded"
/>

            <input
              type="time"
              value={editAppointment.appointment_time}
              onChange={(e) => setEditAppointment({ ...editAppointment, appointment_time: e.target.value })}
              className="w-full border p-2 rounded"
            />

            <select
              value={editAppointment.status}
              onChange={(e) => setEditAppointment({ ...editAppointment, status: e.target.value })}
              className="w-full border p-2 rounded"
            >
              <option>Pending</option>
              <option>Approved</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 border rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}