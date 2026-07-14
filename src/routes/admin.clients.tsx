import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Plus } from "lucide-react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export const Route = createFileRoute("/admin/clients")({
  component: ClientsAdmin,
});

function ClientsAdmin() {
  interface Client {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
    created_at: string;
  }

  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [editClient, setEditClient] = useState({
    id: 0,
    name: "",
    email: "",
    phone: "",
  });
  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  useEffect(() => {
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
  }, []);

  const deleteClient = async (id: number) => {
  const result = await Swal.fire({
    icon: "warning",
    title: "Delete Client?",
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
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/delete_client.php",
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
      setClients((prev) => prev.filter((c) => Number(c.id) !== Number(id)));

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Client deleted successfully.",
        confirmButtonColor: "#b8860b",
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: data.message || "Client could not be deleted.",
        confirmButtonColor: "#b8860b",
      });
    }
  } catch (error) {
    console.error(error);

    Swal.fire({
      icon: "error",
      title: "Server Error",
      text: "Delete failed. Please try again.",
      confirmButtonColor: "#b8860b",
    });
  }
};

  const addClient = async () => {
    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/add_client.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newClient),
        }
      );

      const data = await res.json();

      if (data.success) {
        setClients((prev) => [data.client, ...prev]);

        setNewClient({
          name: "",
          email: "",
          phone: "",
          password: "",
        });

        setShowAddModal(false);

        Swal.fire({
  icon: "success",
  title: "Client Added",
  text: "Client added successfully.",
  confirmButtonColor: "#b8860b",
});
      } else {
        Swal.fire({
  icon: "error",
  title: "Add Failed",
  text: data.message || "Client could not be added.",
  confirmButtonColor: "#b8860b",
});
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
  icon: "error",
  title: "Server Error",
  text: "Failed to add client.",
  confirmButtonColor: "#b8860b",
});
    }
  };

  const saveEdit = async () => {
    console.log("EDIT CLIENT DATA:", editClient);
    console.log("Sending:", editClient);

    if (
      !editClient.id ||
      !editClient.name ||
      !editClient.email ||
      !editClient.phone
    ) {
      Swal.fire({
  icon: "warning",
  title: "Missing Fields",
  text: "All fields are required.",
  confirmButtonColor: "#b8860b",
});
      return;
    }

    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/update_client.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editClient),
        }
      );

      const data = await res.json();

      console.log("Response:", data);

      if (data.success) {
        setClients((prev) =>
          prev.map((c) =>
            Number(c.id) === Number(editClient.id)
              ? {
                  ...c,
                  name: editClient.name,
                  email: editClient.email,
                  phone: editClient.phone,
                }
              : c
          )
        );

        setShowEditModal(false);

        setEditClient({
          id: 0,
          name: "",
          email: "",
          phone: "",
        });

        Swal.fire({
  icon: "success",
  title: "Client Updated",
  text: "Client updated successfully.",
  confirmButtonColor: "#b8860b",
});
      } else {
        Swal.fire({
  icon: "error",
  title: "Update Failed",
  text: data.message || "Client could not be updated.",
  confirmButtonColor: "#b8860b",
});
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
  icon: "error",
  title: "Server Error",
  text: "Update failed. Please try again.",
  confirmButtonColor: "#b8860b",
});
    }
  };

  return (
    <div className="bg-card rounded-2xl border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="font-display text-2xl text-primary">Clients</h2>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />

            <input
              placeholder="Search clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-full border bg-background text-sm"
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="btn-gold rounded-full px-4 py-2 text-sm font-semibold flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground border-b">
            <tr>
              {[
                "ID",
                "Name",
                "Email",
                "Phone",
                "Role",
                "Created",
                "Actions",
              ].map((h) => (
                <th key={h} className="py-3 px-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {clients
              .filter(
                (c) =>
                  c.name.toLowerCase().includes(search.toLowerCase()) ||
                  c.email.toLowerCase().includes(search.toLowerCase())
              )
              .map((c) => (
                <tr key={c.id} className="border-b hover:bg-muted/30">
                  <td className="py-3 px-2 font-mono text-xs">{c.id}</td>

                  <td className="py-3 px-2 font-medium">{c.name}</td>

                  <td className="py-3 px-2"> {c.email}</td>

                  <td className="py-3 px-2">{c.phone}</td>

                  <td className="py-3 px-2">{c.role}</td>

                  <td className="py-3 px-2">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>

                  <td className="py-3 px-2 flex gap-2">
                    <button
                      onClick={() => {
                        setEditClient({
                          id: Number(c.id),
                          name: c.name,
                          email: c.email,
                          phone: c.phone || "",
                        });

                        setShowEditModal(true);
                      }}
                      className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition text-xs font-medium cursor-pointer"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteClient(Number(c.id))}
                      className="px-3 py-1 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition text-xs font-medium cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-2xl w-[400px] space-y-3">
              <h3 className="text-xl font-bold">Add Client</h3>

              <input
                placeholder="Name"
                value={newClient.name}
                onChange={(e) =>
                  setNewClient({
                    ...newClient,
                    name: e.target.value,
                  })
                }
                className="w-full border p-2 rounded"
              />

              <input
                placeholder="Email"
                value={newClient.email}
                onChange={(e) =>
                  setNewClient({
                    ...newClient,
                    email: e.target.value,
                  })
                }
                className="w-full border p-2 rounded"
              />

              <input
                placeholder="Phone"
                value={newClient.phone}
                onChange={(e) =>
                  setNewClient({
                    ...newClient,
                    phone: e.target.value,
                  })
                }
                className="w-full border p-2 rounded"
              />

              <input
                type="password"
                placeholder="Password"
                value={newClient.password}
                onChange={(e) =>
                  setNewClient({
                    ...newClient,
                    password: e.target.value,
                  })
                }
                className="w-full border p-2 rounded"
              />

              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>

                <button onClick={addClient} className="btn-gold px-4 py-2 rounded">
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
        {showEditModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-2xl w-[400px] space-y-3">
              <h3 className="text-xl font-bold">Edit Client</h3>

              <input
                placeholder="Name"
                value={editClient.name}
                onChange={(e) =>
                  setEditClient({
                    ...editClient,
                    name: e.target.value,
                  })
                }
                className="w-full border p-2 rounded"
              />

              <input
                placeholder="Email"
                value={editClient.email}
                onChange={(e) =>
                  setEditClient({
                    ...editClient,
                    email: e.target.value,
                  })
                }
                className="w-full border p-2 rounded"
              />

              <input
                placeholder="Phone"
                value={editClient.phone}
                onChange={(e) =>
                  setEditClient({
                    ...editClient,
                    phone: e.target.value,
                  })
                }
                className="w-full border p-2 rounded"
              />

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowEditModal(false);

                    setEditClient({
                      id: 0,
                      name: "",
                      email: "",
                      phone: "",
                    });
                  }}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>

                <button
                  onClick={saveEdit}
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}