import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Plus,
  Star,
  X,
  Search,
  Users,
  UserCheck,
  UserX,
  Wallet,
  Trash2,
  Edit,
} from "lucide-react";

export const Route = createFileRoute("/admin/staff")({
  component: StaffAdmin,
});

interface Staff {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  salary: string;
  status: string;
  created_at: string;
}

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin";

function StaffAdmin() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    salary: "",
    status: "Active",
  });

  const fetchStaff = async () => {
    try {
      const response = await fetch(`${BASE}/get_staff.php`);
      const data = await response.json();

      if (data.success) {
        setStaff(data.staff || []);
      }
    } catch (error) {
      Swal.fire("Error", "Failed to load staff.", "error");
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      role: "",
      salary: "",
      status: "Active",
    });
  };

  const handleAddStaff = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.role) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all required fields.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const response = await fetch(`${BASE}/add_staff.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    const data = await response.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Staff Added",
        text: "Staff member added successfully.",
        confirmButtonColor: "#d8a04d",
      });

      setShowAddModal(false);
      resetForm();
      fetchStaff();
    } else {
      Swal.fire("Error", data.message || "Staff add failed", "error");
    }
  };

  const openEditModal = (s: Staff) => {
    setSelectedStaff(s);
    setFormData({
      name: s.name,
      email: s.email,
      phone: s.phone,
      role: s.role,
      salary: s.salary,
      status: s.status,
    });
    setShowEditModal(true);
  };

  const handleUpdateStaff = async () => {
    if (!selectedStaff) return;

    if (!formData.name || !formData.email || !formData.phone || !formData.role) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all required fields.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const response = await fetch(`${BASE}/update_staff.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: selectedStaff.id,
        ...formData,
      }),
    });

    const data = await response.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Staff Updated",
        text: "Staff member updated successfully.",
        confirmButtonColor: "#d8a04d",
      });

      setShowEditModal(false);
      setSelectedStaff(null);
      resetForm();
      fetchStaff();
    } else {
      Swal.fire("Error", data.message || "Staff update failed", "error");
    }
  };

  const handleDeleteStaff = async (id: number) => {
    const confirmDelete = await Swal.fire({
      icon: "warning",
      title: "Delete Staff?",
      text: "This staff member will be removed permanently.",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
    });

    if (!confirmDelete.isConfirmed) return;

    const response = await fetch(`${BASE}/delete_staff.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });

    const data = await response.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Staff member deleted successfully.",
        confirmButtonColor: "#d8a04d",
      });

      fetchStaff();
    } else {
      Swal.fire("Error", data.message || "Failed to delete staff", "error");
    }
  };

  const getInitials = (name: string) => {
    return name
      ? name
          .split(" ")
          .map((word) => word[0])
          .join("")
          .toUpperCase()
      : "S";
  };

  const filteredStaff = staff.filter((s) =>
    `${s.name} ${s.email} ${s.phone} ${s.role} ${s.salary} ${s.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalStaff = staff.length;
  const activeStaff = staff.filter((s) => s.status === "Active").length;
  const inactiveStaff = staff.filter((s) => s.status === "Inactive").length;
  const totalSalary = staff.reduce((sum, s) => sum + Number(s.salary || 0), 0);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="text-sm text-[#d8a04d] font-medium">Staff Management</p>

            <h2 className="font-display text-4xl text-primary mt-1">Salon Staff</h2>

            <p className="text-muted-foreground mt-2">
              Manage salon employees, roles, salaries and working status.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowAddModal(true);
            }}
            className="flex items-center justify-center gap-2 bg-[#5a3049] text-white px-6 py-3 rounded-full hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
          >
            <Plus size={18} />
            Add Staff
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Total Staff" value={totalStaff} icon={Users} />
        <Card title="Active Staff" value={activeStaff} icon={UserCheck} />
        <Card title="Inactive Staff" value={inactiveStaff} icon={UserX} />
        <Card
          title="Monthly Salary"
          value={`Rs. ${totalSalary.toLocaleString("en-PK")}`}
          icon={Wallet}
        />
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />

          <input
            type="text"
            placeholder="Search staff by name, email, phone, role, salary or status..."
            className="w-full border rounded-full py-3 pl-12 pr-4 bg-background outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredStaff.map((s) => (
          <div
            key={s.id}
            className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#fbefe8] ring-4 ring-[#fff8f1] text-[#5a3049] grid place-items-center font-bold text-lg">
                {getInitials(s.name)}
              </div>

              <div className="min-w-0">
                <div className="font-display text-2xl text-primary truncate">
                  {s.name}
                </div>

                <div className="text-sm text-[#d8a04d] font-medium">{s.role}</div>

                <div className="flex items-center gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className="w-3.5 h-3.5 fill-[#d8a04d] text-[#d8a04d]"
                    />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1">4.9</span>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-2xl border bg-[#fcfaf7] px-4 py-3">
                <span className="text-sm text-muted-foreground">Phone</span>
                <span className="font-semibold text-primary">{s.phone}</span>
              </div>

              <div className="flex items-center justify-between rounded-2xl border bg-[#fcfaf7] px-4 py-3">
                <span className="text-sm text-muted-foreground">Status</span>

                <span
                  className={`px-4 py-1 rounded-full text-xs font-semibold ${
                    s.status === "Active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {s.status}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl border bg-[#fcfaf7] px-4 py-3">
                <span className="text-sm text-muted-foreground">Salary</span>
                <span className="font-bold text-[#d8a04d]">
                  Rs. {Number(s.salary || 0).toLocaleString("en-PK")}
                </span>
              </div>
            </div>

            <div className="mt-5 text-sm text-muted-foreground truncate">
              {s.email}
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => openEditModal(s)}
                className="flex-1 flex items-center justify-center gap-2 border rounded-full py-2 text-sm hover:bg-[#fcf7f2] transition"
              >
                <Edit size={15} />
                Edit
              </button>

              <button
                onClick={() => handleDeleteStaff(s.id)}
                className="flex-1 flex items-center justify-center gap-2 border border-red-200 text-red-600 rounded-full py-2 text-sm hover:bg-red-50 transition"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          </div>
        ))}

        {filteredStaff.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 bg-white border rounded-3xl p-10 text-center text-muted-foreground">
            👥 No staff members found.
          </div>
        )}
      </div>

      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-8 border shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-sm text-[#d8a04d] font-medium">
                  {showEditModal ? "Update Staff" : "New Staff"}
                </p>

                <h3 className="font-display text-3xl text-primary">
                  {showEditModal ? "Edit Staff" : "Add New Staff"}
                </h3>
              </div>

              <button
                onClick={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  setSelectedStaff(null);
                  resetForm();
                }}
                className="w-10 h-10 rounded-full border flex items-center justify-center hover:bg-[#fcf7f2] transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid gap-4">
              <Input
                placeholder="Full Name"
                value={formData.name}
                onChange={(v: string) => setFormData({ ...formData, name: v })}
              />

              <Input
                placeholder="Email"
                value={formData.email}
                onChange={(v: string) => setFormData({ ...formData, email: v })}
              />

              <Input
                placeholder="Phone"
                value={formData.phone}
                onChange={(v: string) => setFormData({ ...formData, phone: v })}
              />

              <Input
                placeholder="Role e.g. Receptionist"
                value={formData.role}
                onChange={(v: string) => setFormData({ ...formData, role: v })}
              />

              <Input
                placeholder="Salary"
                type="number"
                value={formData.salary}
                onChange={(v: string) => setFormData({ ...formData, salary: v })}
              />

              <select
                className="border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <button
                onClick={showEditModal ? handleUpdateStaff : handleAddStaff}
                className="bg-[#5a3049] text-white rounded-full py-3 font-semibold hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
              >
                {showEditModal ? "Update Staff" : "Save Staff"}
              </button>
            </div>
          </div>
        </div>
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
      <h3 className="font-display text-4xl font-bold text-primary mt-2">
        {value}
      </h3>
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
      className="border rounded-xl px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-[#d8a04d]"
    />
  );
}