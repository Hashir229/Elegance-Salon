import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { CreditCard, Search, Receipt, Wallet } from "lucide-react";

export const Route = createFileRoute("/client/payments")({
  component: PaymentsPage,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

function PaymentsPage() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user?.id) return;

    fetch(`${BASE}/client/get_my_payments.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: user.id,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setPayments(data.payments || []);
        }
      });
  }, [user]);

  const filteredPayments = payments.filter((p) =>
    `${p.service_name} ${p.payment_method} ${p.payment_status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalAmount = payments.reduce(
    (sum, p) => sum + Number(p.amount || 0),
    0
  );

  const paidCount = payments.filter((p) => p.payment_status === "Paid").length;
  const pendingCount = payments.filter(
    (p) => p.payment_status !== "Paid"
  ).length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <p className="text-sm text-[#d8a04d] font-medium">Payment History</p>
        <h2 className="font-display text-4xl text-primary mt-1">
          My Payments
        </h2>
        <p className="text-muted-foreground mt-2">
          View your salon payments, methods and payment status.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Card icon={Wallet} title="Total Amount" value={`Rs. ${totalAmount.toLocaleString("en-PK")}`} />
        <Card icon={Receipt} title="Paid Payments" value={paidCount} />
        <Card icon={CreditCard} title="Pending Payments" value={pendingCount} />
      </div>

      <div className="bg-white border rounded-3xl p-5 shadow-sm">
        <div className="relative mb-5">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by service, method or status..."
            className="w-full border rounded-full py-3 pl-12 pr-4 bg-background outline-none"
          />
        </div>

        <div className="overflow-x-auto border rounded-2xl">
          <table className="w-full text-sm">
            <thead className="bg-[#fbefe8]">
              <tr>
                <th className="p-4 text-left">Service</th>
                <th className="p-4 text-left">Appointment</th>
                <th className="p-4 text-left">Amount</th>
                <th className="p-4 text-left">Method</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-left">Payment Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center p-10 text-muted-foreground">
                    💳 No payment records found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr
                    key={p.id}
                    className="border-t hover:bg-[#fcf7f2] transition"
                  >
                    <td className="p-4 font-medium">{p.service_name}</td>
                    <td className="p-4">{p.appointment_date}</td>
                    <td className="p-4 font-semibold text-primary">
                      Rs. {Number(p.amount).toLocaleString("en-PK")}
                    </td>
                    <td className="p-4">{p.payment_method || "Cash"}</td>
                    <td className="p-4">
                      <span
                        className={`px-4 py-1 rounded-full text-xs font-medium border ${
                          p.payment_status === "Paid"
                            ? "bg-green-100 text-green-700 border-green-300"
                            : "bg-yellow-100 text-yellow-700 border-yellow-300"
                        }`}
                      >
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="p-4">{p.payment_date || "-"}</td>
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

function Card({ icon: Icon, title, value }: any) {
  return (
    <div className="bg-white border rounded-3xl p-6 shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
      <div className="w-12 h-12 rounded-2xl bg-[#fbefe8] ring-4 ring-[#fff8f1] flex items-center justify-center mb-5">
        <Icon className="w-7 h-7 text-[#d8a04d]" />
      </div>
      <p className="text-muted-foreground text-sm">{title}</p>
      <h3 className="font-display text-3xl font-bold text-primary mt-2">
        {value}
      </h3>
    </div>
  );
}