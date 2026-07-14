import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero } from "@/components/PageHero";
import { galleryImages } from "@/data/mockData";
import { X } from "lucide-react";

import hair1 from "@/assets/hair1.jpg";
import hair2 from "@/assets/hair2.jpg";
import hair3 from "@/assets/hair3.jpg";
import nails1 from "@/assets/nails1.jpg";
import nails2 from "@/assets/nails2.jpg";
import skin1 from "@/assets/skin1.jpg";
import skin2 from "@/assets/skin2.jpg";
import bridal1 from "@/assets/bridal1.jpg";
import bridal2 from "@/assets/bridal2.jpg";

const cardImages: Record<number, string> = {
  1: hair3,
  2: nails2,
  3: skin1,
  4: bridal1,
  5: hair2,
  6: nails1,
  7: skin2,
  8: bridal2,
  9: hair1,
};

export const Route = createFileRoute("/gallery")({
  head: () => ({ meta: [{ title: "Gallery — Elegance Salon" }] }),
  component: GalleryPage,
});

const tabs = ["All", "Hair", "Nails", "Skin", "Bridal"] as const;

function GalleryPage() {
  const [filter, setFilter] = useState<(typeof tabs)[number]>("All");
  const [open, setOpen] = useState<number | null>(null);

  const list =
    filter === "All"
      ? galleryImages
      : galleryImages.filter((g) => g.category === filter);

  return (
    <>
      <PageHero
        title="Our Gallery"
        subtitle="A glimpse of the transformations we create every day."
      />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-5 py-2 rounded-full text-sm font-medium ${
                  filter === t ? "btn-gold" : "bg-muted hover:bg-accent/20"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((g, i) => (
              <button
                key={g.id}
                onClick={() => setOpen(g.id)}
                className="block w-full rounded-2xl overflow-hidden group relative card-lift"
                style={{ height: "320px" }}
              >
                <img
                  src={cardImages[g.id]}
                  alt={g.prompt}
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-0 flex items-end p-4 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition">
                  <div className="text-white">
                    <div className="text-xs opacity-80">{g.category}</div>
                    <div className="font-display text-lg">{g.prompt}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {open &&
        (() => {
          const g = galleryImages.find((x) => x.id === open)!;

          return (
            <div
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur grid place-items-center p-4"
              onClick={() => setOpen(null)}
            >
              <div
                className="relative max-w-3xl w-full aspect-video rounded-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={cardImages[g.id]}
                  alt={g.prompt}
                  className="w-full h-full object-cover"
                />

                <button
                  onClick={() => setOpen(null)}
                  className="absolute -top-4 -right-4 w-10 h-10 rounded-full bg-white text-primary grid place-items-center shadow-lg"
                >
                  <X />
                </button>

                <div className="absolute bottom-5 left-5 text-white">
                  <div className="text-xs opacity-80">{g.category}</div>
                  <div className="font-display text-2xl">{g.prompt}</div>
                </div>
              </div>
            </div>
          );
        })()}
    </>
  );
}