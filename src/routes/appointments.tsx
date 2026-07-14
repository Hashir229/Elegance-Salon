import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { services, stylists } from "@/data/mockData";
import { PageHero } from "@/components/PageHero";
import { Check, ChevronRight, Calendar as CalIcon, Clock } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/appointments")({
  head: () => ({ meta: [{ title: "Book Appointment — Elegance Salon" }] }),
  component: AppointmentsPage,
});

const timeSlots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
const booked = ["11:00", "14:00", "17:00"];

function AppointmentsPage() {
  const [step, setStep] = useState(1);
  const [service, setService] = useState("");
  const [stylist, setStylist] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [info, setInfo] = useState({ name: "", email: "", phone: "" });
  const [done, setDone] = useState<string | null>(null);
const [bookingLoading, setBookingLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      setInfo({
        name: user.name || "",
        email: user.email || "",
        phone: "",
      });
    }
  }, [user]);

  const canNext1 = !!service;
  const canNext2 = stylist && date && time;
  const canBook = info.name && info.email && info.phone;

  const submit = async () => {
  if (!user) {
    Swal.fire({
      icon: "warning",
      title: "Login Required",
      text: "Please login first.",
      confirmButtonColor: "#b8860b",
    });
    return;
  }

  const selectedService = services.find((s) => s.id === service);
  const selectedStylist = stylists.find((s) => s.name === stylist);

  setBookingLoading(true);

  try {
    const res = await fetch(
      "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/client/book_appointment.php",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: user.id,
          stylist_id: selectedStylist?.id || null,
          service_name: selectedService?.name || service,
          appointment_date: date,
          appointment_time: time,
        }),
      }
    );

    const data = await res.json();

    if (data.success) {
      const ref = "EL-" + data.appointment_id;

      setDone(ref);

      await Swal.fire({
        icon: "success",
        title: "Appointment Booked!",
        text: "Your appointment has been saved successfully.",
        confirmButtonColor: "#b8860b",
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "Booking Failed",
        text: data.message || "Unable to book appointment.",
        confirmButtonColor: "#b8860b",
      });
    }
  } catch {
    Swal.fire({
      icon: "error",
      title: "Server Error",
      text: "Unable to connect to backend.",
      confirmButtonColor: "#b8860b",
    });
  }

  setBookingLoading(false);
};
  if (done) {
    
    const svc = services.find(s => s.id === service);
    return (
      <>
        <PageHero title="You're booked!" subtitle="We've sent a confirmation to your email." />
        <section className="py-12">
          <div className="max-w-xl mx-auto px-5">
            <div className="bg-card rounded-3xl border p-8 shadow-[var(--shadow-soft)]">
              <div className="w-16 h-16 mx-auto rounded-full btn-gold grid place-items-center mb-4"><Check className="w-7 h-7" /></div>
              <div className="text-center font-display text-2xl text-primary">Reference: {done}</div>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Service</dt><dd>{svc?.name}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Stylist</dt><dd>{stylist}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Date</dt><dd>{date}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Time</dt><dd>{time}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Client</dt><dd>{info.name}</dd></div>
                <div className="border-t pt-3 flex justify-between font-semibold"><dt>Total</dt><dd className="text-accent">${svc?.priceFrom}</dd></div>
              </dl>
              <button onClick={() => { setDone(null); setStep(1); setService(""); setStylist(""); setDate(""); setTime(""); setInfo({ name: "", email: "", phone: "" }); }} className="mt-6 w-full btn-gold rounded-full py-3 font-semibold">Book another</button>
            </div>
          </div>
        </section>
      </>
    );
  }


  return (
    <>
      <PageHero title="Book an Appointment" subtitle="Three simple steps to your next look." />
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-5">
          {/* Stepper */}
          <div className="flex items-center justify-center gap-2 md:gap-6 mb-10">
            {[1, 2, 3].map(n => (
              <div key={n} className="flex items-center gap-2">
                <div className={`w-10 h-10 rounded-full grid place-items-center font-semibold transition ${step >= n ? "btn-gold" : "bg-muted text-muted-foreground"}`}>{n}</div>
                <span className={`hidden md:inline text-sm ${step >= n ? "text-primary font-medium" : "text-muted-foreground"}`}>
                  {n === 1 ? "Service" : n === 2 ? "Stylist & Time" : "Your Info"}
                </span>
                {n < 3 && <ChevronRight className="text-muted-foreground" />}
              </div>
            ))}
          </div>

          <div className="bg-card rounded-3xl border p-6 md:p-10 shadow-[var(--shadow-soft)]">
            {step === 1 && (
              <div>
                <h3 className="font-display text-2xl text-primary mb-6">Choose a service</h3>
                <div className="grid md:grid-cols-2 gap-3">
                  {services.map(s => (
                    <button key={s.id} onClick={() => setService(s.id)} className={`text-left p-4 rounded-xl border-2 transition ${service === s.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold">{s.name}</div>
                          <div className="text-xs text-muted-foreground">{s.category} • {s.duration} min</div>
                        </div>
                        <div className="text-accent font-semibold">${s.priceFrom}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-7">
                <div>
                  <h3 className="font-display text-2xl text-primary mb-4">Choose a stylist</h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {stylists.map(st => (
                      <button key={st.id} onClick={() => setStylist(st.name)} className={`p-3 rounded-xl border-2 flex items-center gap-3 ${stylist === st.name ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"}`}>
                        <div className="w-10 h-10 rounded-full btn-gold grid place-items-center text-sm font-semibold">{st.initials}</div>
                        <div className="text-left text-sm"><div className="font-medium">{st.name}</div><div className="text-xs text-muted-foreground">{st.specialty}</div></div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="font-medium flex items-center gap-2 mb-2"><CalIcon className="w-4 h-4 text-accent" /> Date</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split("T")[0]} className="w-full px-4 py-3 rounded-xl border bg-background" />
                  </div>
                  <div>
                    <label className="font-medium flex items-center gap-2 mb-2"><Clock className="w-4 h-4 text-accent" /> Time</label>
                    <div className="grid grid-cols-5 gap-2">
                      {timeSlots.map(t => {
                        const isBooked = booked.includes(t);
                        return (
                          <button key={t} disabled={isBooked} onClick={() => setTime(t)} className={`py-2 rounded-lg text-xs font-medium transition ${isBooked ? "bg-muted text-muted-foreground line-through cursor-not-allowed" : time === t ? "btn-gold" : "bg-secondary text-primary hover:bg-accent/20"}`}>
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4">
                <h3 className="font-display text-2xl text-primary mb-2">Your details</h3>
                {(["name", "email", "phone"] as const).map(f => (
                  <div key={f}>
                    <label className="text-sm font-medium capitalize">{f}</label>
                    <input value={info[f]} onChange={e => setInfo({ ...info, [f]: e.target.value })} type={f === "email" ? "email" : "text"} className="mt-1 w-full px-4 py-3 rounded-xl border bg-background" />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 flex justify-between">
              <button onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1} className="px-6 py-2.5 rounded-full border disabled:opacity-40">Back</button>
              {step < 3 ? (
                <button onClick={() => setStep(s => s + 1)} disabled={step === 1 ? !canNext1 : !canNext2} className="btn-gold rounded-full px-7 py-2.5 font-semibold disabled:opacity-50">Continue</button>
              ) : (
                <button
  onClick={submit}
  disabled={!canBook || bookingLoading}
  className="btn-gold rounded-full px-7 py-2.5 font-semibold disabled:opacity-50"
>
  {bookingLoading ? "Booking..." : "Confirm Booking"}
</button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
