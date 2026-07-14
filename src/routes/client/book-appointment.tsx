import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useAuth } from "@/lib/auth-context";
import { CalendarPlus, Scissors, UserRound, CalendarDays, Clock } from "lucide-react";

export const Route = createFileRoute("/client/book-appointment")({
  component: BookAppointment,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

function BookAppointment() {
  const { user } = useAuth();

  const [services, setServices] = useState<any[]>([]);
  const [stylists, setStylists] = useState<any[]>([]);

  const [serviceName, setServiceName] = useState("");
  const [stylistId, setStylistId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    fetch(`${BASE}/admin/get_services.php`)
      .then((res) => res.json())
      .then((data) => setServices(data.services || []));

    fetch(`${BASE}/admin/get_stylists.php`)
      .then((res) => res.json())
      .then((data) => setStylists(data.stylists || []));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) {
      Swal.fire("Error", "Please login again", "error");
      return;
    }

    const res = await fetch(`${BASE}/client/book_appointment.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: user.id,
        service_name: serviceName,
        stylist_id: stylistId,
        appointment_date: date,
        appointment_time: time,
      }),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Appointment Booked",
        text: "Your appointment has been booked successfully.",
        confirmButtonColor: "#d8a04d",
      });

      setServiceName("");
      setStylistId("");
      setDate("");
      setTime("");
    } else {
      Swal.fire("Error", data.message || "Failed to book appointment", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <p className="text-sm text-[#d8a04d] font-medium">New Booking</p>
        <h2 className="font-display text-4xl text-primary mt-1">
          Book Your Appointment ✨
        </h2>
        <p className="text-muted-foreground mt-2">
          Select your preferred service, stylist, date and time.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="bg-white border rounded-3xl p-7 shadow-sm max-w-3xl space-y-5"
      >
        <div className="grid md:grid-cols-2 gap-5">
          <Field icon={Scissors} label="Select Service">
            <select
              required
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full outline-none bg-transparent font-medium text-primary"
            >
              <option value="">Choose service</option>
              {services.map((s) => (
                <option key={s.id} value={s.service_name}>
                  {s.service_name} - Rs. {s.price}
                </option>
              ))}
            </select>
          </Field>

          <Field icon={UserRound} label="Select Stylist">
            <select
              value={stylistId}
              onChange={(e) => setStylistId(e.target.value)}
              className="w-full outline-none bg-transparent font-medium text-primary"
            >
              <option value="">Choose stylist</option>
              {stylists.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} - {s.specialty || s.speciality || "Stylist"}
                </option>
              ))}
            </select>
          </Field>

          <Field icon={CalendarDays} label="Appointment Date">
            <input
              required
              type="date"
              min={new Date().toISOString().split("T")[0]}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full outline-none bg-transparent font-medium text-primary"
            />
          </Field>

          <Field icon={Clock} label="Appointment Time">
            <input
              required
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full outline-none bg-transparent font-medium text-primary"
            />
          </Field>
        </div>

        <button className="w-full md:w-auto bg-[#5a3049] text-white rounded-full px-7 py-3 font-semibold flex items-center justify-center gap-2 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
          <CalendarPlus size={18} />
          Book Appointment
        </button>
      </form>
    </div>
  );
}

function Field({ icon: Icon, label, children }: any) {
  return (
    <div className="border rounded-2xl p-4 bg-background hover:bg-[#fcf7f2] transition">
      <label className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
        <Icon size={17} />
        {label}
      </label>
      {children}
    </div>
  );
}