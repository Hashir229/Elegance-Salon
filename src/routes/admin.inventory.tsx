import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Plus,
  AlertTriangle,
  Search,
  Package,
  Boxes,
  CheckCircle,
  Trash2,
  Edit,
} from "lucide-react";

export const Route = createFileRoute("/admin/inventory")({
  component: Inventory,
});

interface InventoryItem {
  id: number;
  product_name: string;
  quantity: number;
  threshold_quantity: number;
  created_at: string;
}

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin";

function Inventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [newItem, setNewItem] = useState({
    product_name: "",
    quantity: "",
    threshold_quantity: "",
  });

  const [editItem, setEditItem] = useState({
    id: 0,
    product_name: "",
    quantity: "",
    threshold_quantity: "",
  });

  const loadInventory = () => {
    fetch(`${BASE}/get_inventory.php`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setInventory(data.inventory || []);
      })
      .catch(() => {
        Swal.fire("Error", "Failed to load inventory.", "error");
      });
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const addInventory = async () => {
    if (!newItem.product_name || !newItem.quantity || !newItem.threshold_quantity) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all inventory fields.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const res = await fetch(`${BASE}/add_inventory.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newItem),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Stock Added",
        text: "Inventory item added successfully.",
        confirmButtonColor: "#d8a04d",
      });

      setNewItem({ product_name: "", quantity: "", threshold_quantity: "" });
      setShowAddModal(false);
      loadInventory();
    } else {
      Swal.fire("Error", data.message || "Failed to add inventory.", "error");
    }
  };

  const updateInventory = async () => {
    if (!editItem.product_name || !editItem.quantity || !editItem.threshold_quantity) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all inventory fields.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const res = await fetch(`${BASE}/update_inventory.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editItem),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Stock Updated",
        text: "Inventory item updated successfully.",
        confirmButtonColor: "#d8a04d",
      });

      setShowEditModal(false);
      setEditItem({
        id: 0,
        product_name: "",
        quantity: "",
        threshold_quantity: "",
      });
      loadInventory();
    } else {
      Swal.fire("Error", data.message || "Failed to update inventory.", "error");
    }
  };

  const deleteInventory = async (id: number) => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "Delete Item?",
      text: "This inventory item will be removed permanently.",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
    });

    if (!confirm.isConfirmed) return;

    const res = await fetch(`${BASE}/delete_inventory.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Inventory item deleted successfully.",
        confirmButtonColor: "#d8a04d",
      });

      setInventory((prev) => prev.filter((item) => Number(item.id) !== Number(id)));
    } else {
      Swal.fire("Error", data.message || "Delete failed.", "error");
    }
  };

  const filteredInventory = inventory.filter((item) =>
    item.product_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalItems = inventory.length;
  const lowStock = inventory.filter(
    (i) => Number(i.quantity) <= Number(i.threshold_quantity)
  ).length;
  const inStock = inventory.filter(
    (i) => Number(i.quantity) > Number(i.threshold_quantity)
  ).length;
  const totalQuantity = inventory.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-sm text-[#d8a04d] font-medium">
              Stock Management
            </p>
            <h2 className="font-display text-4xl text-primary mt-1">
              Inventory
            </h2>
            <p className="text-muted-foreground mt-2">
              Manage salon products, stock quantity and low stock alerts.
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 bg-[#5a3049] text-white px-6 py-3 rounded-full hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
          >
            <Plus size={18} />
            Add Stock
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Total Products" value={totalItems} icon={Package} />
        <Card title="Total Quantity" value={totalQuantity} icon={Boxes} />
        <Card title="In Stock" value={inStock} icon={CheckCircle} />
        <Card title="Low Stock" value={lowStock} icon={AlertTriangle} />
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm">
        <div className="relative mb-5">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
          <input
            placeholder="Search product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-full py-3 pl-12 pr-4 bg-background outline-none"
          />
        </div>

        <div className="overflow-x-auto border rounded-2xl">
          <table className="w-full text-sm">
            <thead className="bg-[#fbefe8]">
              <tr>
                <th className="text-left p-4">ID</th>
                <th className="text-left p-4">Product</th>
                <th className="text-left p-4">Quantity</th>
                <th className="text-left p-4">Threshold</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Created</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-muted-foreground">
                    📦 No inventory items found.
                  </td>
                </tr>
              ) : (
                filteredInventory.map((item) => {
                  const low =
                    Number(item.quantity) <= Number(item.threshold_quantity);

                  return (
                    <tr
                      key={item.id}
                      className="border-t hover:bg-[#fcf7f2] transition"
                    >
                      <td className="p-4 font-mono text-xs">{item.id}</td>
                      <td className="p-4 font-medium text-primary">
                        {item.product_name}
                      </td>
                      <td className="p-4 font-semibold">{item.quantity}</td>
                      <td className="p-4">{item.threshold_quantity}</td>

                      <td className="p-4">
                        {low ? (
                          <span className="inline-flex items-center gap-1 px-4 py-1 rounded-full text-xs font-medium border bg-red-100 text-red-700 border-red-300">
                            <AlertTriangle className="w-3 h-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-4 py-1 rounded-full text-xs font-medium border bg-green-100 text-green-700 border-green-300">
                            <CheckCircle className="w-3 h-3" />
                            In Stock
                          </span>
                        )}
                      </td>

                      <td className="p-4">
                        {item.created_at
                          ? new Date(item.created_at).toLocaleDateString()
                          : "-"}
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => {
                              setEditItem({
                                id: Number(item.id),
                                product_name: item.product_name,
                                quantity: String(item.quantity),
                                threshold_quantity: String(
                                  item.threshold_quantity
                                ),
                              });
                              setShowEditModal(true);
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                          >
                            <Edit size={15} />
                            Edit
                          </button>

                          <button
                            onClick={() => deleteInventory(Number(item.id))}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition"
                          >
                            <Trash2 size={15} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <InventoryModal
          title="Add Inventory Item"
          onCancel={() => setShowAddModal(false)}
          onSave={addInventory}
          saveText="Save Item"
        >
          <Input
            placeholder="Product Name"
            value={newItem.product_name}
            onChange={(v: string) =>
              setNewItem({ ...newItem, product_name: v })
            }
          />
          <Input
            type="number"
            placeholder="Quantity"
            value={newItem.quantity}
            onChange={(v: string) => setNewItem({ ...newItem, quantity: v })}
          />
          <Input
            type="number"
            placeholder="Threshold Quantity"
            value={newItem.threshold_quantity}
            onChange={(v: string) =>
              setNewItem({ ...newItem, threshold_quantity: v })
            }
          />
        </InventoryModal>
      )}

      {showEditModal && (
        <InventoryModal
          title="Edit Inventory Item"
          onCancel={() => setShowEditModal(false)}
          onSave={updateInventory}
          saveText="Update Item"
        >
          <Input
            placeholder="Product Name"
            value={editItem.product_name}
            onChange={(v: string) =>
              setEditItem({ ...editItem, product_name: v })
            }
          />
          <Input
            type="number"
            placeholder="Quantity"
            value={editItem.quantity}
            onChange={(v: string) => setEditItem({ ...editItem, quantity: v })}
          />
          <Input
            type="number"
            placeholder="Threshold Quantity"
            value={editItem.threshold_quantity}
            onChange={(v: string) =>
              setEditItem({ ...editItem, threshold_quantity: v })
            }
          />
        </InventoryModal>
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

function InventoryModal({ title, children, onCancel, onSave, saveText }: any) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl space-y-4">
        <h3 className="text-3xl font-display text-primary">{title}</h3>

        {children}

        <div className="flex justify-end gap-3 pt-3">
          <button
            onClick={onCancel}
            className="px-5 py-3 rounded-full border hover:bg-[#fcf7f2] transition"
          >
            Cancel
          </button>

          <button
            onClick={onSave}
            className="px-5 py-3 rounded-full bg-[#d8a04d] text-white font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all"
          >
            {saveText}
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text" }: any) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
    />
  );
}