import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { services, type ServiceCategory } from "@/data/mockData";
import { PageHero } from "@/components/PageHero";
import { Clock } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

import haircutStyling from "@/assets/haircut-styling.jpg";
import hairColour from "@/assets/haircolour-highlights.jpg";
import luxuryManicure from "@/assets/luxury-manicure.jpg";
import spaPedicure from "@/assets/spa-pedicure.jpg";
import glowFacial from "@/assets/glow-facial.jpg";
import eyebrowThreading from "@/assets/eyebrow-threading.jpg";
import bridalPackage from "@/assets/bridal-package.jpg";
import makeupApplication from "@/assets/makeup-application.jpg";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Elegance Salon" },
      {
        name: "description",
        content:
          "Hair styling, color, manicure, pedicure, facials, bridal and makeup services.",
      },
    ],
  }),
  component: ServicesPage,
});

const tabs = ["All", "Hair", "Nails", "Skin", "Bridal"] as const;

const serviceImages: Record<string, string> = {
  "Hair Cut & Styling": haircutStyling,
  "Hair Color & Highlights": hairColour,
  "Luxury Manicure": luxuryManicure,
  "Spa Pedicure": spaPedicure,
  "Glow Facial": glowFacial,
  "Eyebrow Threading": eyebrowThreading,
  "Bridal Package": bridalPackage,
  "Makeup Application": makeupApplication,
};

function ServicesPage() {

  const { user } = useAuth();

  const handleBookService = async () => {
    if (user) {
      window.location.href = "/appointments";
      return;
    }

    const result = await Swal.fire({
      icon: "warning",
      title: "Login Required",
      text: "Please login or register before booking this service.",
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

  const [filter, setFilter] = useState<(typeof tabs)[number]>("All");

  const list =
    filter === "All"
      ? services
      : services.filter((s) => s.category === (filter as ServiceCategory));

  return (
    <>
      <PageHero
        title="Our Premium Services"
        subtitle="Crafted experiences for every part of you."
      />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition ${filter === t
                  ? "btn-gold"
                  : "bg-muted text-foreground hover:bg-accent/20"
                  }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((s) => (
              <article
                key={s.id}
                className="card-lift bg-card border rounded-2xl overflow-hidden"
              >
                <div className="h-56 relative overflow-hidden">
                  <img
                    src={serviceImages[s.name]}
                    alt={s.name}
                    className="w-full h-full object-cover"
                  />

                  <span className="absolute top-4 left-4 bg-white/90 text-primary text-xs font-semibold px-3 py-1 rounded-full">
                    {s.category}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="font-display text-2xl text-primary">
                    {s.name}
                  </h3>

                  <p className="text-sm text-muted-foreground mt-2">
                    {s.description}
                  </p>

                  <div className="mt-5 flex items-center gap-4 text-sm">
                    <span className="text-accent font-semibold">
                      From ${s.priceFrom}
                    </span>

                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-4 h-4" /> {s.duration} min
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleBookService}
                    className="w-full text-center mt-5 btn-gold rounded-full py-2.5 font-semibold"
                  >
                    Book This Service
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}