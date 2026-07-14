import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Mail,
  Phone,
  Search,
  Eye,
  Trash2,
  CheckCircle,
  MessageSquare,
} from "lucide-react";

export const Route = createFileRoute("/admin/contact-messages")({
  component: AdminContactMessages,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin";

function AdminContactMessages() {
  const [messages, setMessages] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const loadMessages = () => {
    fetch(`${BASE}/get_contact_messages.php`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setMessages(data.messages || []);
      });
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const markAsRead = async (id: number) => {
    const res = await fetch(`${BASE}/update_contact_status.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "Read" }),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Marked as Read",
        confirmButtonColor: "#d8a04d",
      });
      loadMessages();
    } else {
      Swal.fire("Error", data.message || "Update failed", "error");
    }
  };

  const deleteMessage = async (id: number) => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "Delete Message?",
      text: "This message will be removed permanently.",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
    });

    if (!confirm.isConfirmed) return;

    const res = await fetch(`${BASE}/delete_contact_message.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Message deleted successfully.",
        confirmButtonColor: "#d8a04d",
      });
      loadMessages();
    } else {
      Swal.fire("Error", data.message || "Delete failed", "error");
    }
  };

  const viewMessage = (m: any) => {
    Swal.fire({
      title: m.subject || "Contact Inquiry",
      html: `
        <div style="text-align:left">
          <p><b>Name:</b> ${m.name}</p>
          <p><b>Email:</b> ${m.email}</p>
          <p><b>Phone:</b> ${m.phone || "N/A"}</p>
          <hr/>
          <p style="margin-top:10px">${m.message}</p>
        </div>
      `,
      confirmButtonColor: "#d8a04d",
    });
  };

  const filtered = messages.filter((m) =>
    `${m.name} ${m.email} ${m.phone} ${m.subject} ${m.message} ${m.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const total = messages.length;
  const unread = messages.filter((m) => m.status !== "Read").length;
  const read = messages.filter((m) => m.status === "Read").length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <p className="text-sm text-[#d8a04d] font-medium">Customer Support</p>
        <h2 className="font-display text-4xl text-primary mt-1">
          Contact Messages
        </h2>
        <p className="text-muted-foreground mt-2">
          View, search, read and manage customer inquiries.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Card title="Total Messages" value={total} />
        <Card title="Unread" value={unread} />
        <Card title="Read" value={read} />
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
          <input
            placeholder="Search messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-full py-3 pl-12 pr-4 bg-background outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5">
        {filtered.map((m) => (
          <div
            key={m.id}
            className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl text-primary">
                  {m.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {m.subject || "Contact Inquiry"}
                </p>
              </div>

              <span
                className={`px-4 py-1 rounded-full text-xs font-medium border ${
                  m.status === "Read"
                    ? "bg-green-100 text-green-700 border-green-300"
                    : "bg-yellow-100 text-yellow-700 border-yellow-300"
                }`}
              >
                {m.status || "Unread"}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-gray-700 line-clamp-2">
              {m.message}
            </p>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4" /> {m.email}
              </span>

              {m.phone && (
                <span className="flex items-center gap-2">
                  <Phone className="w-4 h-4" /> {m.phone}
                </span>
              )}

              <span>{m.created_at}</span>
            </div>

            <div className="flex flex-wrap gap-2 mt-5">
              <button
                onClick={() => viewMessage(m)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fbefe8] text-[#5a3049] hover:bg-[#f4dfcf] transition"
              >
                <Eye size={16} />
                View
              </button>

              <button
                onClick={() => markAsRead(m.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 transition"
              >
                <CheckCircle size={16} />
                Mark Read
              </button>

              <button
                onClick={() => deleteMessage(m.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition"
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="bg-white border rounded-3xl p-10 text-center text-muted-foreground">
            📩 No messages found.
          </div>
        )}
      </div>
    </div>
  );
}

function Card({ title, value }: any) {
  return (
    <div className="bg-white border rounded-3xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
      <div className="w-12 h-12 rounded-2xl bg-[#fbefe8] ring-4 ring-[#fff8f1] flex items-center justify-center mb-5">
        <MessageSquare className="w-7 h-7 text-[#d8a04d]" />
      </div>
      <p className="text-muted-foreground text-sm">{title}</p>
      <h3 className="font-display text-5xl font-bold text-primary mt-2">
        {value}
      </h3>
    </div>
  );
}