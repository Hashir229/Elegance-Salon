import { Link } from "@tanstack/react-router";
import { Scissors, Instagram, Facebook, Twitter, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-20">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16 grid md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="w-9 h-9 rounded-full btn-gold grid place-items-center"><Scissors className="w-4 h-4" /></span>
            <span className="font-display text-xl">Elegance Salon</span>
          </div>
          <p className="text-sm opacity-80">Where beauty meets excellence. Premium hair, nail and skincare services since 2020.</p>
        </div>
        <div>
          <h4 className="font-display text-lg mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm opacity-90">
            {["Services","Appointments","Gallery","Staff","Contact"].map((l)=>(
              <li key={l}><Link to={`/${l.toLowerCase()}`} className="hover:text-accent">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-display text-lg mb-4">Hours</h4>
          <ul className="space-y-2 text-sm opacity-90">
            <li>Mon–Fri: 9am – 8pm</li>
            <li>Saturday: 9am – 9pm</li>
            <li>Sunday: 10am – 6pm</li>
          </ul>
        </div>
        <div>
          <h4 className="font-display text-lg mb-4">Connect</h4>
          <div className="flex gap-3">
            {[Instagram, Facebook, Twitter, Mail].map((Icon, i) => (
              <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-accent grid place-items-center transition">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="max-w-7xl mx-auto px-5 lg:px-8 py-5 text-xs opacity-70 text-center">
          © {new Date().getFullYear()} Elegance Salon. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
