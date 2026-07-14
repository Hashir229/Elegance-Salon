import { createFileRoute, Link } from "@tanstack/react-router";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { Scissors, Palette, Hand, Sparkles, Flower2, Crown, Award, Clock, Heart, Calendar, Star } from "lucide-react";
import heroImg from "@/assets/hero-salon.jpg";
import aboutImg from "@/assets/about-salon.jpg";
import { services, testimonials } from "@/data/mockData";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Elegance Salon — Where Beauty Meets Excellence" },
      { name: "description", content: "Premium hair, nails, skin and bridal services. Book your appointment today." },
      { property: "og:title", content: "Elegance Salon" },
      { property: "og:description", content: "Where beauty meets excellence." },
    ],
  }),
  component: Home,
});

const iconMap: Record<string, any> = { Scissors, Palette, Hand, Sparkles, Flower2, Crown };

function Home() {
  const { user } = useAuth();

  const handleBookAppointment = async () => {
    if (user) {
      window.location.href = "/appointments";
      return;
    }

    const result = await Swal.fire({
      icon: "warning",
      title: "Login Required",
      text: "Please login or register before booking an appointment.",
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

  return (
    <>
      {/* HERO */}
      <section className="relative min-h-screen flex items-center">
        <img src={heroImg} alt="Elegance Salon interior" className="absolute inset-0 w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/70 via-primary/40 to-mauve/60" />
        <div className="gold-orb top-28 right-20 luxury-float" />
        <div className="gold-orb bottom-28 left-16 luxury-float" />
        
        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 text-white animate-fade-up luxury-reveal">
          <p className="uppercase tracking-[0.3em] text-accent text-sm mb-4">✦ Established 2020 ✦</p>
          <h1 className="font-display text-5xl md:text-7xl max-w-3xl leading-tight">
            Welcome to <span className="text-accent">Elegance Salon</span> — Where Beauty Meets Excellence
          </h1>
          <p className="mt-6 max-w-xl text-white/85 text-lg">
            Indulge in premium hair, skincare and bridal services crafted by award-winning artists.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={handleBookAppointment}
              className="btn-gold shimmer rounded-full px-8 py-3.5 font-semibold"
            >
              Book Appointment
            </button>
            <Link to="/services" className="rounded-full px-8 py-3.5 font-semibold border-2 border-white/80 hover:bg-white hover:text-primary transition">
              Our Services
            </Link>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-primary text-primary-foreground py-12">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { n: "500+", l: "Happy Clients" },
            { n: "10+", l: "Expert Stylists" },
            { n: "15+", l: "Premium Services" },
            { n: "5", l: "Years of Excellence" },
          ].map((s) => (
            <div key={s.l}>
              <div className="font-display text-4xl md:text-5xl text-accent">{s.n}</div>
              <div className="text-sm mt-1 opacity-85">{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
          <div className="relative luxury-image-zoom rounded-3xl luxury-glow">
            <img src={aboutImg} alt="About" className="rounded-3xl shadow-[var(--shadow-soft)]" width={1024} height={1024} loading="lazy" />
            <div className="absolute -bottom-6 -right-6 bg-card rounded-2xl px-6 py-4 shadow-xl hidden md:block">
              <div className="flex items-center gap-3"><Award className="text-accent" /><div><div className="font-display text-lg">Award Winning</div><div className="text-xs text-muted-foreground">Best Salon 2024</div></div></div>
            </div>
          </div>
          <div>
            <p className="uppercase tracking-[0.25em] text-accent text-xs mb-3">About Us</p>
            <h2 className="font-display text-4xl md:text-5xl text-primary">A sanctuary of beauty &amp; care.</h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              At Elegance Salon, every visit is an experience. From master colorists to skincare specialists, our team blends
              artistry with the finest products to bring out your most confident self.
            </p>
            <ul className="mt-6 space-y-3">
              {["Master-certified stylists", "Premium, cruelty-free products", "Hygienic, calming atmosphere"].map(t => (
                <li key={t} className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-accent" />{t}</li>
              ))}
            </ul>
            <Link to="/staff" className="inline-block mt-8 btn-gold rounded-full px-7 py-3 font-semibold">Meet the Team</Link>
          </div>
        </div>
      </section>

      {/* SERVICES PREVIEW */}
      <section className="py-24 bg-gradient-to-b from-background to-blush/20">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-14">
            <p className="uppercase tracking-[0.25em] text-accent text-xs mb-3">What We Offer</p>
            <h2 className="font-display text-4xl md:text-5xl text-primary">Signature Services</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.slice(0, 6).map((s) => {
              const Icon = iconMap[s.icon] || Sparkles;
              return (
                <div key={s.id} className="card-lift luxury-3d-card bg-card rounded-2xl p-7 border">
                  <div className="w-14 h-14 rounded-2xl btn-gold grid place-items-center mb-5"><Icon className="w-6 h-6" /></div>
                  <h3 className="font-display text-2xl text-primary">{s.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-accent font-semibold">From ${s.priceFrom}</span>
                    <button
                      type="button"
                      onClick={handleBookAppointment}
                      className="text-sm font-medium text-primary hover:text-accent"
                    >
                      Book Now →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl md:text-5xl text-primary">Why Choose Elegance</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { i: Award, t: "Expert Staff", d: "Industry-trained masters." },
              { i: Heart, t: "Premium Products", d: "Only the finest brands." },
              { i: Calendar, t: "Easy Booking", d: "Online in under 60 seconds." },
              { i: Clock, t: "Flexible Hours", d: "Open 7 days a week." },
            ].map(({ i: Icon, t, d }) => (
              <div key={t} className="text-center card-lift luxury-3d-card p-6 rounded-2xl border border-transparent">
                <div className="w-16 h-16 mx-auto rounded-full bg-blush/50 grid place-items-center mb-4"><Icon className="w-7 h-7 text-primary" /></div>
                <h3 className="font-display text-xl text-primary">{t}</h3>
                <p className="text-sm text-muted-foreground mt-1">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl md:text-5xl">Loved by Our Clients</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(t => (
              <div key={t.name} className="bg-white/10 backdrop-blur rounded-2xl p-7 border border-white/15 luxury-3d-card">
                <div className="flex gap-1 mb-3">{[...Array(t.rating)].map((_, i) => <Star key={i} className="w-4 h-4 fill-accent text-accent" />)}</div>
                <p className="italic opacity-90">“{t.text}”</p>
                <div className="mt-5 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full btn-gold grid place-items-center font-semibold">{t.name[0]}</div>
                  <div className="font-medium">{t.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-5 lg:px-8 text-center bg-gradient-to-br from-blush/40 via-champagne to-accent/20 rounded-3xl py-16 luxury-glow luxury-reveal">
          <h2 className="font-display text-4xl md:text-5xl text-primary">Ready for a New Look?</h2>
          <p className="mt-3 text-muted-foreground">Book your appointment today and let us pamper you.</p>
          <button
            type="button"
            onClick={handleBookAppointment}
            className="inline-block mt-8 btn-gold shimmer rounded-full px-10 py-4 font-semibold"
          >
            Book Now
          </button>
        </div>
      </section>
    </>
  );
}