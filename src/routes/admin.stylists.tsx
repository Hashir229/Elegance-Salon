import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Plus, Edit, Trash2, Scissors, Phone, Sparkles } from "lucide-react";
import Swal from "sweetalert2";

export const Route = createFileRoute("/admin/stylists")({
  component: AdminStylists,
});

interface Stylist {
  id: number;
  name: string;
  phone: string;
  specialty: string;
  created_at: string;
}

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin";

function AdminStylists() {
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [search, setSearch] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [newStylist, setNewStylist] = useState({
    name: "",
    phone: "",
    specialty: "",
  });

  // Added Edit States
  const [showEditModal, setShowEditModal] = useState(false);
  const [editStylist, setEditStylist] = useState({
    id: 0,
    name: "",
    phone: "",
    specialty: "",
  });

  useEffect(() => {
    fetch(`${BASE}/get_stylists.php`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStylists(data.stylists);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const addStylist = async () => {
    if (!newStylist.name || !newStylist.phone || !newStylist.specialty) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all stylist details.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    try {
      const res = await fetch(`${BASE}/add_stylist.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newStylist),
      });

      const data = await res.json();

      if (data.success) {
        setStylists((prev) => [data.stylist, ...prev]);

        setNewStylist({
          name: "",
          phone: "",
          specialty: "",
        });

        setShowAddModal(false);

        Swal.fire({
          icon: "success",
          title: "Stylist Added",
          text: "Stylist added successfully.",
          confirmButtonColor: "#d8a04d",
        });
      } else {
        Swal.fire("Error", data.message || "Something went wrong", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to add stylist", "error");
    }
  };

  const deleteStylist = async (id: number) => {
    const confirmDelete = await Swal.fire({
      icon: "warning",
      title: "Delete Stylist?",
      text: "This stylist will be removed permanently.",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
    });

    if (!confirmDelete.isConfirmed) return;

    try {
      const res = await fetch(`${BASE}/delete_stylist.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const data = await res.json();

      if (data.success) {
        setStylists((prev) =>
          prev.filter((s) => Number(s.id) !== Number(id))
        );

        Swal.fire({
          icon: "success",
          title: "Deleted",
          text: "Stylist deleted successfully.",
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

  // Added Save Edit Function
  const saveEdit = async () => {
    if (!editStylist.name || !editStylist.phone || !editStylist.specialty) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all stylist details.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    try {
      const res = await fetch(`${BASE}/update_stylist.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editStylist),
      });

      const data = await res.json();

      if (data.success) {
        setStylists((prev) =>
          prev.map((s) =>
            Number(s.id) === Number(editStylist.id)
              ? {
                  ...s,
                  name: editStylist.name,
                  phone: editStylist.phone,
                  specialty: editStylist.specialty,
                }
              : s
          )
        );

        setShowEditModal(false);

        Swal.fire({
          icon: "success",
          title: "Stylist Updated",
          text: "Stylist updated successfully.",
          confirmButtonColor: "#d8a04d",
        });
      } else {
        Swal.fire("Error", data.message || "Something went wrong", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Update failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-sm text-[#d8a04d] font-medium">Stylist Management</p>
            <h2 className="font-display text-4xl text-primary mt-1">Salon Stylists</h2>
            <p className="text-muted-foreground mt-2">
              Manage salon stylists, contact details and specialties.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 bg-[#5a3049] text-white px-6 py-3 rounded-full hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
          >
            <Plus size={18} />
            Add Stylist
          </button>
        </div>
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
          <input
            placeholder="Search stylist by name, phone or specialty..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-full py-3 pl-12 pr-4 bg-background outline-none"
          />
        </div>
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#fbefe8] text-[#5a3049]">
            <tr>
              <th className="py-3 px-4 rounded-l-xl">ID</th>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Phone</th>
              <th className="py-3 px-4">Specialty</th>
              <th className="py-3 px-4">Created</th>
              <th className="py-3 px-4 rounded-r-xl">Actions</th>
            </tr>
          </thead>

          <tbody>
            {stylists
              .filter(
                (s) =>
                  s.name.toLowerCase().includes(search.toLowerCase()) ||
                  s.specialty.toLowerCase().includes(search.toLowerCase())
              )
              .map((s) => (
                <tr
                  key={s.id}
                  className="border-t hover:bg-[#fcf7f2] transition"
                >
                  <td className="py-3 px-4 font-mono text-xs">{s.id}</td>
                  <td className="py-3 px-4 font-medium">{s.name}</td>
                  <td className="py-3 px-4">{s.phone}</td>
                  <td className="py-3 px-4">{s.specialty}</td>
                  <td className="py-3 px-4">
                    {new Date(s.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 flex gap-2">
                    <button
                      onClick={() => {
                        setEditStylist({
                          id: Number(s.id),
                          name: s.name,
                          phone: s.phone || "",
                          specialty: s.specialty || "",
                        });
                        setShowEditModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition text-xs font-medium"
                    >
                      <Edit size={14} />
                      Edit
                    </button>

                    <button
                      onClick={() => deleteStylist(Number(s.id))}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition text-xs font-medium"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-3xl w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold">Add Stylist</h3>

            <input
              placeholder="Name"
              value={newStylist.name}
              onChange={(e) =>
                setNewStylist({
                  ...newStylist,
                  name: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
            />

            <input
              placeholder="Phone"
              value={newStylist.phone}
              onChange={(e) =>
                setNewStylist({
                  ...newStylist,
                  phone: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
            />

            <input
              placeholder="Specialty"
              value={newStylist.specialty}
              onChange={(e) =>
                setNewStylist({
                  ...newStylist,
                  specialty: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-5 py-3 rounded-full border hover:bg-[#fcf7f2] transition"
              >
                Cancel
              </button>

              <button
                onClick={addStylist}
                className="px-5 py-3 rounded-full bg-[#d8a04d] text-white font-semibold hover:shadow-lg transition"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-3xl w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold">Edit Stylist</h3>

            <input
              placeholder="Name"
              value={editStylist.name}
              onChange={(e) =>
                setEditStylist({
                  ...editStylist,
                  name: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
            />

            <input
              placeholder="Phone"
              value={editStylist.phone}
              onChange={(e) =>
                setEditStylist({
                  ...editStylist,
                  phone: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
            />

            <input
              placeholder="Specialty"
              value={editStylist.specialty}
              onChange={(e) =>
                setEditStylist({
                  ...editStylist,
                  specialty: e.target.value,
                })
              }
              className="w-full border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowEditModal(false)}
                className="px-5 py-3 rounded-full border hover:bg-[#fcf7f2] transition"
              >
                Cancel
              </button>

              <button
                onClick={saveEdit}
                className="px-5 py-3 rounded-full bg-[#5a3049] text-white font-semibold hover:shadow-lg transition"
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