import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CalendarDays, Clock, CheckCircle, Plus } from "lucide-react";

export const Route = createFileRoute("/receptionist/")({
  component: ReceptionistDashboard,
});

type Appointment = {
  id: number;
  appointment_date: string;
  status: string;
};

const API =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin/get_appointment.php";

function ReceptionistDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    fetch(API)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAppointments(data.appointments);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const today = new Date().toISOString().split("T")[0];

  const todayAppointments = appointments.filter(
    (a) => a.appointment_date === today
  ).length;

  const pending = appointments.filter(
    (a) => a.status === "Pending"
  ).length;

  const completed = appointments.filter(
    (a) => a.status === "Completed"
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-5xl font-serif text-[#5a3049]">
          Welcome Receptionist 👋
        </h1>
        <p className="text-gray-600 mt-2">
          Manage today's appointments quickly and efficiently.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow">
          <CalendarDays className="w-10 h-10 text-[#d8a04d]" />
          <h3 className="mt-4 text-xl font-semibold">
            Today's Appointments
          </h3>
          <p className="text-4xl font-serif mt-2">{todayAppointments}</p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow">
          <Clock className="w-10 h-10 text-[#d8a04d]" />
          <h3 className="mt-4 text-xl font-semibold">Pending</h3>
          <p className="text-4xl font-serif mt-2">{pending}</p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow">
          <CheckCircle className="w-10 h-10 text-[#d8a04d]" />
          <h3 className="mt-4 text-xl font-semibold">Completed</h3>
          <p className="text-4xl font-serif mt-2">{completed}</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-serif text-[#5a3049]">
              Quick Actions
            </h2>
            <p className="text-gray-500 mt-2">
              Receptionist only manages appointments.
            </p>
          </div>

          <Link
            to={"/receptionist/appointments" as any}
            className="flex items-center gap-2 bg-[#d8a04d] text-white px-6 py-3 rounded-full"
          >
            <Plus size={18} />
            Open Appointments
          </Link>
        </div>
      </div>
    </div>
  );
}