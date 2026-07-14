import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { Search, Star, Trash2, CheckCircle, XCircle } from "lucide-react";

export const Route = createFileRoute("/admin/reviews")({
  component: AdminReviews,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin";

function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const loadReviews = () => {
    fetch(`${BASE}/get_reviews.php`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setReviews(data.reviews || []);
      });
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch(`${BASE}/update_review_status.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Updated",
        text: `Review marked as ${status}.`,
        confirmButtonColor: "#d8a04d",
      });
      loadReviews();
    } else {
      Swal.fire("Error", data.message || "Update failed", "error");
    }
  };

  const deleteReview = async (id: number) => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "Delete Review?",
      text: "This review will be removed permanently.",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
    });

    if (!confirm.isConfirmed) return;

    const res = await fetch(`${BASE}/delete_review.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Review deleted successfully.",
        confirmButtonColor: "#d8a04d",
      });
      loadReviews();
    } else {
      Swal.fire("Error", data.message || "Delete failed", "error");
    }
  };

  const filtered = reviews.filter((r) =>
    `${r.name} ${r.email} ${r.review} ${r.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const total = reviews.length;
  const approved = reviews.filter((r) => r.status === "Approved").length;
  const pending = reviews.filter((r) => r.status === "Pending").length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <p className="text-sm text-[#d8a04d] font-medium">Client Feedback</p>
        <h2 className="font-display text-4xl text-primary mt-1">
          Reviews Management
        </h2>
        <p className="text-muted-foreground mt-2">
          View, approve, reject and manage client reviews.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Card title="Total Reviews" value={total} />
        <Card title="Approved" value={approved} />
        <Card title="Pending" value={pending} />
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
          <input
            placeholder="Search by name, email, review or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-full py-3 pl-12 pr-4 bg-background outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5">
        {filtered.map((r) => (
          <div
            key={r.id}
            className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl text-primary">
                  {r.name}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {r.email || "No email"}
                </p>
              </div>

              <span className={`px-4 py-1 rounded-full text-xs font-medium border ${badgeClass(r.status)}`}>
                {r.status}
              </span>
            </div>

            <div className="flex gap-1 mt-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-5 h-5 ${
                    n <= Number(r.rating)
                      ? "fill-[#d8a04d] text-[#d8a04d]"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-gray-700">
              {r.review}
            </p>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-5">
              <p className="text-xs text-muted-foreground">{r.created_at}</p>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => updateStatus(r.id, "Approved")}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 transition"
                >
                  <CheckCircle size={16} />
                  Approve
                </button>

                <button
                  onClick={() => updateStatus(r.id, "Rejected")}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-50 text-yellow-700 hover:bg-yellow-100 transition"
                >
                  <XCircle size={16} />
                  Reject
                </button>

                <button
                  onClick={() => deleteReview(r.id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="bg-white border rounded-3xl p-10 text-center text-muted-foreground">
            ⭐ No reviews found.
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
        <Star className="w-7 h-7 text-[#d8a04d]" />
      </div>
      <p className="text-muted-foreground text-sm">{title}</p>
      <h3 className="font-display text-5xl font-bold text-primary mt-2">
        {value}
      </h3>
    </div>
  );
}

function badgeClass(status: string) {
  if (status === "Approved")
    return "bg-green-100 text-green-700 border-green-300";

  if (status === "Rejected")
    return "bg-red-100 text-red-700 border-red-300";

  return "bg-yellow-100 text-yellow-700 border-yellow-300";
}