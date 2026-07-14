import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Receipt,
  CreditCard,
  Wallet,
  Landmark,
  Smartphone,
} from "lucide-react";
import Swal from "sweetalert2";

export const Route = createFileRoute("/admin/payments")({
  component: Payments,
});

interface Payment {
  id: number;
  appointment_id: number;
  amount: number;
  payment_method: string;
  payment_status: string;
  created_at: string;
}
interface AppointmentOption {
  id: number;
  service_name: string;
  appointment_date: string;
  appointment_time: string;
  client_name: string;
  stylist_name: string;
  service_price: number;
}

function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [appointments, setAppointments] = useState<AppointmentOption[]>([]);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Payment | null>(null);
  const [newPayment, setNewPayment] = useState({
    appointment_id: "",
    amount: "",
    payment_method: "Cash",
    payment_status: "Paid",
  });

  const [editPayment, setEditPayment] = useState({
    id: 0,
    appointment_id: "",
    amount: "",
    payment_method: "Cash",
    payment_status: "Paid",
  });

  useEffect(() => {
    fetch(
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/get_payments.php"
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setPayments(data.payments);
      })
      .catch((err) => console.error(err));

    fetch(
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/get_payment_appointments.php"
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAppointments(data.appointments);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const totalRevenue = payments
    .filter((p) => p.payment_status === "Paid")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const pendingAmount = payments
    .filter((p) => p.payment_status === "Pending")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const addPayment = async () => {
    if (!newPayment.appointment_id || !newPayment.amount) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please select appointment and amount.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/add_payment.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newPayment),
        }
      );

      const data = await res.json();

      if (data.success) {
        setPayments((prev) => [data.payment, ...prev]);
        setNewPayment({
          appointment_id: "",
          amount: "",
          payment_method: "Cash",
          payment_status: "Paid",
        });
        setShowAddModal(false);
        Swal.fire({
          icon: "success",
          title: "Payment Added",
          text: "Payment recorded successfully.",
          confirmButtonColor: "#d8a04d",
        });
      } else {
        Swal.fire("Error", data.message || "Something went wrong", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to add payment", "error");
    }
  };

  const updatePayment = async () => {
    if (
      !editPayment.appointment_id ||
      !editPayment.amount ||
      !editPayment.payment_method ||
      !editPayment.payment_status
    ) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please select appointment and amount.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/update_payment.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editPayment),
        }
      );

      const data = await res.json();

      if (data.success) {
        setPayments((prev) =>
          prev.map((p) =>
            Number(p.id) === Number(editPayment.id)
              ? {
                  ...p,
                  appointment_id: Number(editPayment.appointment_id),
                  amount: Number(editPayment.amount),
                  payment_method: editPayment.payment_method,
                  payment_status: editPayment.payment_status,
                }
              : p
          )
        );

        setShowEditModal(false);
        setEditPayment({
          id: 0,
          appointment_id: "",
          amount: "",
          payment_method: "Cash",
          payment_status: "Paid",
        });

        Swal.fire({
          icon: "success",
          title: "Payment Updated",
          text: "Payment details updated successfully.",
          confirmButtonColor: "#d8a04d",
        });
      } else {
        Swal.fire("Error", data.message || "Something went wrong", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to update payment", "error");
    }
  };

  const deletePayment = async (id: number) => {
    const confirmDelete = await Swal.fire({
      icon: "warning",
      title: "Delete Payment?",
      text: "This payment record will be removed permanently.",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
    });

    if (!confirmDelete.isConfirmed) return;

    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/delete_payment.php",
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
        setPayments((prev) =>
          prev.filter((payment) => Number(payment.id) !== Number(id))
        );

        Swal.fire({
          icon: "success",
          title: "Deleted",
          text: "Payment deleted successfully.",
          confirmButtonColor: "#d8a04d",
        });
      } else {
        Swal.fire("Error", data.message || "Something went wrong", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Delete failed", "error");
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-3 gap-6">
        <div className="rounded-3xl border bg-gradient-to-r from-emerald-50 to-white p-6 shadow-sm hover:shadow-lg transition">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <h2 className="font-display text-3xl text-green-700 mt-2">
                Rs. {totalRevenue.toLocaleString()}
              </h2>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-green-100 grid place-items-center">
              <Wallet className="text-green-700" />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border bg-gradient-to-r from-amber-50 to-white p-6 shadow-sm hover:shadow-lg transition">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Pending Payments</p>
              <h2 className="font-display text-3xl text-amber-700 mt-2">
                Rs. {pendingAmount.toLocaleString()}
              </h2>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-amber-100 grid place-items-center">
              <CreditCard className="text-amber-700" />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border bg-gradient-to-r from-violet-50 to-white p-6 shadow-sm hover:shadow-lg transition">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-muted-foreground">Transactions</p>
              <h2 className="font-display text-3xl text-primary mt-2">
                {payments.length}
              </h2>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-violet-100 grid place-items-center">
              <Receipt className="text-violet-700" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-card border rounded-2xl p-5">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <h2 className="font-display text-2xl text-primary">Payments & Invoices</h2>

          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                placeholder="Search invoice, client, service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 pr-4 py-3 rounded-full border bg-background shadow-sm focus:ring-2 focus:ring-[#d8a04d] outline-none transition text-sm w-80"
              />
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="btn-gold rounded-full px-6 py-3 font-semibold shadow-lg hover:scale-105 transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Payment
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#fbefe8] text-[#5a3049] text-left">
              <tr>
                {["Invoice", "Appointment", "Amount", "Method", "Status", "Date", "Actions"].map((h) => (
                  <th key={h} className="py-3 px-2">{h}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {payments
                .filter((p) => {
                  const appt = appointments.find(
                    (a) => Number(a.id) === Number(p.appointment_id)
                  );

                  const searchText = `
                    INV-${p.id}
                    ${p.id}
                    ${p.appointment_id}
                    ${p.amount}
                    ${p.payment_method}
                    ${p.payment_status}
                    ${p.created_at}
                    ${appt?.client_name || ""}
                    ${appt?.stylist_name || ""}
                    ${appt?.service_name || ""}
                    ${appt?.appointment_date || ""}
                    ${appt?.appointment_time || ""}
                  `.toLowerCase();

                  return searchText.includes(search.toLowerCase());
                })
                .map((p) => (
                  <tr key={p.id} className="border-b hover:bg-[#fcf8f4] transition duration-300">
                    <td className="py-3 px-2 font-mono text-xs">
                      <span className="bg-[#f6ead8] text-[#8a5a2b] px-3 py-1 rounded-full font-semibold">
                        INV-{p.id}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      {(() => {
                        const appt = appointments.find(
                          (a) => Number(a.id) === Number(p.appointment_id)
                        );

                        return appt ? (
                          <div>
                            <div className="font-medium">{appt.client_name}</div>
                            <div className="text-xs text-muted-foreground">
                              {appt.service_name} • {appt.appointment_date}
                            </div>
                          </div>
                        ) : (
                          <>#{p.appointment_id}</>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-2 font-semibold text-accent">Rs. {p.amount}</td>
                    <td className="py-3 px-2">
                      <span className="inline-flex items-center gap-2">
                        {p.payment_method === "Cash" && (
                          <Wallet className="w-4 h-4 text-green-600" />
                        )}

                        {p.payment_method === "Card" && (
                          <CreditCard className="w-4 h-4 text-blue-600" />
                        )}

                        {(p.payment_method === "JazzCash" ||
                          p.payment_method === "EasyPaisa") && (
                          <Smartphone className="w-4 h-4 text-purple-600" />
                        )}

                        {p.payment_method === "Bank Transfer" && (
                          <Landmark className="w-4 h-4 text-amber-600" />
                        )}

                        <span>{p.payment_method}</span>
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs ${
                          p.payment_status === "Paid"
                            ? "bg-green-100 text-green-700"
                            : p.payment_status === "Pending"
                            ? "bg-amber-100 text-amber-700"
                            : p.payment_status === "Refunded"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-2 flex gap-2">
                      <button
                        onClick={() => setSelectedReceipt(p)}
                        className="px-3 py-1 rounded-lg bg-[#f6ead8] text-[#8a5a2b] hover:bg-[#edd2aa] transition text-xs font-medium flex items-center gap-1"
                      >
                        <Receipt className="w-3 h-3" />
                        Receipt
                      </button>

                      <button
                        onClick={() => {
                          setEditPayment({
                            id: Number(p.id),
                            appointment_id: String(p.appointment_id),
                            amount: String(p.amount),
                            payment_method: p.payment_method,
                            payment_status: p.payment_status,
                          });
                          setShowEditModal(true);
                        }}
                        className="px-3 py-1 rounded-lg bg-[#e8f2ff] text-[#2857a4] hover:bg-[#d6e7ff] transition text-xs font-medium cursor-pointer"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deletePayment(Number(p.id))}
                        className="px-3 py-1 rounded-lg bg-[#fdeaea] text-[#d64545] hover:bg-[#ffd8d8] transition text-xs font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[420px] space-y-3">
            <h3 className="text-xl font-bold">Add Payment</h3>

            <select
              value={newPayment.appointment_id}
              onChange={(e) => {
                const selectedId = e.target.value;

                const selectedAppointment = appointments.find(
                  (a) => Number(a.id) === Number(selectedId)
                );

                setNewPayment({
                  ...newPayment,
                  appointment_id: selectedId,
                  amount: selectedAppointment
                    ? String(selectedAppointment.service_price)
                    : "",
                });
              }}
              className="w-full border p-2 rounded"
            >
              <option value="">Select Appointment</option>

              {appointments.map((a) => (
                <option key={a.id} value={a.id}>
                  #{a.id} | {a.client_name} | {a.service_name} | Rs.{" "}
                  {Number(a.service_price).toLocaleString()}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Amount"
              value={newPayment.amount}
              onChange={(e) =>
                setNewPayment({ ...newPayment, amount: e.target.value })
              }
              className="w-full border p-2 rounded"
            />

            <select
              value={newPayment.payment_method}
              onChange={(e) =>
                setNewPayment({ ...newPayment, payment_method: e.target.value })
              }
              className="w-full border p-2 rounded"
            >
              <option>Cash</option>
              <option>Card</option>
              <option>JazzCash</option>
              <option>EasyPaisa</option>
              <option>Bank Transfer</option>
            </select>

            <select
              value={newPayment.payment_status}
              onChange={(e) =>
                setNewPayment({ ...newPayment, payment_status: e.target.value })
              }
              className="w-full border p-2 rounded"
            >
              <option>Paid</option>
              <option>Pending</option>
              <option>Refunded</option>
              <option>Failed</option>
            </select>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button onClick={addPayment} className="btn-gold px-4 py-2 rounded">
                Save Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[420px] space-y-3">
            <h3 className="text-xl font-bold">Edit Payment</h3>

            <select
              value={editPayment.appointment_id}
              onChange={(e) =>
                setEditPayment({
                  ...editPayment,
                  appointment_id: e.target.value,
                })
              }
              className="w-full border p-2 rounded"
            >
              <option value="">Select Appointment</option>

              {appointments.map((a) => (
                <option key={a.id} value={a.id}>
                  #{a.id} - {a.client_name} - {a.service_name} - {a.appointment_date}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Amount"
              value={editPayment.amount}
              onChange={(e) =>
                setEditPayment({ ...editPayment, amount: e.target.value })
              }
              className="w-full border p-2 rounded"
            />

            <select
              value={editPayment.payment_method}
              onChange={(e) =>
                setEditPayment({ ...editPayment, payment_method: e.target.value })
              }
              className="w-full border p-2 rounded"
            >
              <option>Cash</option>
              <option>Card</option>
              <option>JazzCash</option>
              <option>EasyPaisa</option>
              <option>Bank Transfer</option>
            </select>

            <select
              value={editPayment.payment_status}
              onChange={(e) =>
                setEditPayment({ ...editPayment, payment_status: e.target.value })
              }
              className="w-full border p-2 rounded"
            >
              <option>Paid</option>
              <option>Pending</option>
              <option>Refunded</option>
              <option>Failed</option>
            </select>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={updatePayment}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Update Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedReceipt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl w-[430px] space-y-4">
            <div className="text-center border-b pb-3">
              <h3 className="text-2xl font-bold text-primary">Elegance Salon</h3>
              <p className="text-xs text-muted-foreground">Payment Receipt</p>
            </div>

            {(() => {
              const appt = appointments.find(
                (a) => Number(a.id) === Number(selectedReceipt.appointment_id)
              );

              return (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Invoice:</span>
                    <strong>INV-{selectedReceipt.id}</strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Client:</span>
                    <strong>{appt?.client_name || "N/A"}</strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Service:</span>
                    <strong>{appt?.service_name || "N/A"}</strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Stylist:</span>
                    <strong>{appt?.stylist_name || "N/A"}</strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Method:</span>
                    <strong>{selectedReceipt.payment_method}</strong>
                  </div>

                  <div className="flex justify-between">
                    <span>Status:</span>
                    <strong>{selectedReceipt.payment_status}</strong>
                  </div>

                  <div className="flex justify-between border-t pt-3 text-lg">
                    <span>Total:</span>
                    <strong>
                      Rs. {Number(selectedReceipt.amount).toLocaleString()}
                    </strong>
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-end gap-2 pt-3">
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 border rounded"
              >
                Close
              </button>

              <button onClick={() => window.print()} className="btn-gold px-4 py-2 rounded">
                Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}