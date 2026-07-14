import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { useAuth } from "@/lib/auth-context";
import { PageHero } from "@/components/PageHero";
import { stylists, type Stylist } from "@/data/mockData";
import { Star, X } from "lucide-react";

import aisha from "@/assets/aisha.avif";
import emma from "@/assets/emma.jpg";
import lina from "@/assets/lina.jpg";
import maria from "@/assets/maria.jpg";
import sana from "@/assets/sana.jpg";
import zara from "@/assets/zara.jpg";

export const Route = createFileRoute("/staff")({
  head: () => ({ meta: [{ title: "Our Staff — Elegance Salon" }] }),
  component: StaffPage,
});

const staffImages: Record<string, string> = {
  "Aisha": aisha,
  "Emma": emma,
  "Lina": lina,
  "Maria": maria,
  "Sana": sana,
  "Zara": zara,
};

function getStaffImage(st: Stylist) {
  const firstName = st.name.split(" ")[0];
  return staffImages[firstName];
}

function StaffPage() {
  const { user } = useAuth();

const handleBookStylist = async () => {
  if (user) {
    window.location.href = "/appointments";
    return;
  }

  const result = await Swal.fire({
    icon: "warning",
    title: "Login Required",
    text: "Please login or register before booking an appointment with a stylist.",
    showCancelButton: true,
    confirmButtonText: "Login / Register",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#b8860b",
    cancelButtonColor: "#6b7280",
  });

  if (result.isConfirmed) {
    window.location.href = "/login";
  }
};

  const [selected, setSelected] = useState<Stylist | null>(null);

  return (
    <>
      <PageHero
        title="Meet Our Expert Stylists"
        subtitle="Passionate artists devoted to bringing out your best."
      />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {stylists.map((st) => (
            <button
              key={st.id}
              onClick={() => setSelected(st)}
              className="text-left bg-card border rounded-3xl p-7 card-lift"
            >
              <div className="w-28 h-28 rounded-full mx-auto overflow-hidden border-4 border-accent/30 shadow-md">
                <img
                  src={getStaffImage(st)}
                  alt={st.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <h3 className="mt-4 font-display text-2xl text-primary text-center">
                {st.name}
              </h3>

              <p className="text-center text-sm text-accent">{st.specialty}</p>

              <div className="mt-3 flex justify-center items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(st.rating)
                        ? "fill-accent text-accent"
                        : "text-muted"
                    }`}
                  />
                ))}

                <span className="text-xs text-muted-foreground ml-1">
                  {st.rating}
                </span>
              </div>

              <p className="text-xs text-muted-foreground text-center mt-2">
                {st.years} years experience
              </p>
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur grid place-items-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-card rounded-3xl p-8 max-w-md w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted"
            >
              <X />
            </button>

            <div className="w-32 h-32 rounded-full mx-auto overflow-hidden border-4 border-accent/30 shadow-md">
              <img
                src={getStaffImage(selected)}
                alt={selected.name}
                className="w-full h-full object-cover"
              />
            </div>

            <h3 className="mt-4 font-display text-3xl text-primary text-center">
              {selected.name}
            </h3>

            <p className="text-center text-accent">{selected.specialty}</p>

            <p className="mt-5 text-sm text-center text-muted-foreground">
              {selected.bio}
            </p>

            <div className="mt-5 flex justify-around text-center text-sm">
              <div>
                <div className="font-display text-2xl text-primary">
                  {selected.years}
                </div>
                <div className="text-xs text-muted-foreground">Years</div>
              </div>

              <div>
                <div className="font-display text-2xl text-primary">
                  {selected.rating}
                </div>
                <div className="text-xs text-muted-foreground">Rating</div>
              </div>
            </div>

           <button
  type="button"
  onClick={handleBookStylist}
  className="w-full mt-6 btn-gold rounded-full py-3 text-center font-semibold"
>
  Book with {selected.name.split(" ")[0]}
</button>
          </div>
        </div>
      )}
    </>
  );
}