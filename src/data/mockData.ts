export type ServiceCategory = "Hair" | "Nails" | "Skin" | "Bridal" | "Makeup";

export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  priceFrom: number;
  duration: number; // minutes
  icon: string; // lucide name
}

export const services: Service[] = [
  { id: "haircut", name: "Hair Cut & Styling", category: "Hair", description: "Precision cuts and signature styling by master stylists.", priceFrom: 45, duration: 60, icon: "Scissors" },
  { id: "color", name: "Hair Color & Highlights", category: "Hair", description: "Balayage, ombré and rich single-tone color.", priceFrom: 95, duration: 120, icon: "Palette" },
  { id: "manicure", name: "Luxury Manicure", category: "Nails", description: "Shape, cuticle care and premium polish.", priceFrom: 35, duration: 45, icon: "Hand" },
  { id: "pedicure", name: "Spa Pedicure", category: "Nails", description: "Soak, exfoliation, massage and polish.", priceFrom: 50, duration: 60, icon: "Sparkles" },
  { id: "facial", name: "Glow Facial", category: "Skin", description: "Deep cleanse, exfoliation and hydrating mask.", priceFrom: 80, duration: 75, icon: "Flower2" },
  { id: "bridal", name: "Bridal Package", category: "Bridal", description: "Hair, makeup, nails — your full bridal day.", priceFrom: 350, duration: 240, icon: "Crown" },
  { id: "makeup", name: "Makeup Application", category: "Makeup", description: "Day, evening or photoshoot looks.", priceFrom: 60, duration: 60, icon: "Brush" },
  { id: "brows", name: "Eyebrow Threading", category: "Skin", description: "Precise shaping for a polished frame.", priceFrom: 18, duration: 20, icon: "Eye" },
];

export interface Stylist {
  id: string; name: string; specialty: string; years: number; rating: number; bio: string; initials: string;
}

export const stylists: Stylist[] = [
  { id: "s1", name: "Aisha Khan", specialty: "Master Hair Colorist", years: 9, rating: 4.9, bio: "Balayage specialist trained in London.", initials: "AK" },
  { id: "s2", name: "Maria Rossi", specialty: "Bridal & Updos", years: 12, rating: 5.0, bio: "Signature bridal artist for 200+ weddings.", initials: "MR" },
  { id: "s3", name: "Sana Ahmed", specialty: "Nail Artist", years: 6, rating: 4.8, bio: "Gel & nail-art certified.", initials: "SA" },
  { id: "s4", name: "Lina Park", specialty: "Skin & Facials", years: 8, rating: 4.9, bio: "Korean glass-skin facial expert.", initials: "LP" },
  { id: "s5", name: "Emma Wilson", specialty: "Makeup Artist", years: 7, rating: 4.9, bio: "Editorial & photoshoot looks.", initials: "EW" },
  { id: "s6", name: "Zara Iqbal", specialty: "Senior Stylist", years: 11, rating: 4.8, bio: "Precision cuts & textured styling.", initials: "ZI" },
];

export interface Appointment {
  id: string; client: string; service: string; stylist: string; date: string; time: string; status: "Confirmed" | "Pending" | "Cancelled"; price: number;
}

export const appointments: Appointment[] = [
  { id: "A-1042", client: "Hira Nadeem", service: "Hair Color & Highlights", stylist: "Aisha Khan", date: "2026-06-20", time: "10:00", status: "Confirmed", price: 120 },
  { id: "A-1043", client: "Sara Malik", service: "Glow Facial", stylist: "Lina Park", date: "2026-06-20", time: "11:30", status: "Confirmed", price: 80 },
  { id: "A-1044", client: "Noor Fatima", service: "Bridal Package", stylist: "Maria Rossi", date: "2026-06-21", time: "09:00", status: "Pending", price: 380 },
  { id: "A-1045", client: "Ayesha Tariq", service: "Luxury Manicure", stylist: "Sana Ahmed", date: "2026-06-19", time: "14:00", status: "Confirmed", price: 35 },
  { id: "A-1046", client: "Mehwish Ali", service: "Hair Cut & Styling", stylist: "Zara Iqbal", date: "2026-06-18", time: "16:00", status: "Cancelled", price: 50 },
];

export const clients = [
  { id: "C-201", name: "Hira Nadeem", email: "hira@example.com", phone: "+92 300 1234567", visits: 12, spent: 1450 },
  { id: "C-202", name: "Sara Malik", email: "sara@example.com", phone: "+92 301 7654321", visits: 8, spent: 920 },
  { id: "C-203", name: "Noor Fatima", email: "noor@example.com", phone: "+92 302 9876543", visits: 4, spent: 1620 },
  { id: "C-204", name: "Ayesha Tariq", email: "ayesha@example.com", phone: "+92 303 1112223", visits: 15, spent: 2100 },
];

export interface InventoryItem { id: string; name: string; category: string; qty: number; threshold: number; price: number; }
export const inventory: InventoryItem[] = [
  { id: "P1", name: "Olaplex No.3", category: "Hair Care", qty: 22, threshold: 10, price: 28 },
  { id: "P2", name: "OPI Gel Polish", category: "Nails", qty: 6, threshold: 10, price: 15 },
  { id: "P3", name: "Argan Oil Serum", category: "Hair Care", qty: 14, threshold: 10, price: 22 },
  { id: "P4", name: "Hydrating Mask", category: "Skin", qty: 4, threshold: 10, price: 18 },
  { id: "P5", name: "Bridal Foundation Kit", category: "Makeup", qty: 3, threshold: 5, price: 95 },
  { id: "P6", name: "Lash Extensions Set", category: "Beauty", qty: 30, threshold: 10, price: 40 },
];

export const payments = [
  { id: "INV-9001", client: "Hira Nadeem", date: "2026-06-15", amount: 120, status: "Paid" },
  { id: "INV-9002", client: "Sara Malik", date: "2026-06-15", amount: 80, status: "Paid" },
  { id: "INV-9003", client: "Noor Fatima", date: "2026-06-14", amount: 380, status: "Pending" },
  { id: "INV-9004", client: "Ayesha Tariq", date: "2026-06-13", amount: 35, status: "Paid" },
  { id: "INV-9005", client: "Mehwish Ali", date: "2026-06-12", amount: 50, status: "Pending" },
];

export const galleryImages = [
  { id: 1, category: "Hair", prompt: "Glamorous balayage" },
  { id: 2, category: "Nails", prompt: "Pink gel manicure" },
  { id: 3, category: "Skin", prompt: "Glowing facial" },
  { id: 4, category: "Bridal", prompt: "Bridal hairstyle" },
  { id: 5, category: "Hair", prompt: "Long curled hair" },
  { id: 6, category: "Nails", prompt: "Nude pedicure" },
  { id: 7, category: "Skin", prompt: "Skincare ritual" },
  { id: 8, category: "Bridal", prompt: "Bride makeup" },
  { id: 9, category: "Hair", prompt: "Modern bob cut" },
];

export const testimonials = [
  { name: "Hira N.", rating: 5, text: "Absolutely the best salon experience I've ever had. Aisha worked magic on my color!" },
  { name: "Sara M.", rating: 5, text: "The bridal package was flawless. Maria made me feel like royalty on my wedding day." },
  { name: "Noor F.", rating: 5, text: "Their glow facial transformed my skin. I'll never go anywhere else." },
];
