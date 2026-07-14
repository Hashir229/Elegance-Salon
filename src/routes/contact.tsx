import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import { PageHero } from "@/components/PageHero";
import { MapPin, Phone, Mail, Clock, Star } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — Elegance Salon" }] }),
  component: ContactPage,
});

function ContactPage() {
  const [rating, setRating] = useState(5);
  const [contact, setContact] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [review, setReview] = useState({
    name: "",
    email: "",
    review: "",
  });

  const [sendingMessage, setSendingMessage] = useState(false);
  const [sendingReview, setSendingReview] = useState(false);

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();

    setSendingMessage(true);

    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/contact_submit.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(contact),
        }
      );

      const data = await res.json();

      if (data.success) {
        await Swal.fire({
          icon: "success",
          title: "Message Sent!",
          text: "Thank you. We have received your message.",
          confirmButtonColor: "#b8860b",
        });

        setContact({
          name: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Oops!",
          text: data.message,
        });
      }
    } catch {
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Unable to connect to server.",
      });
    }

    setSendingMessage(false);
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    setSendingReview(true);

    try {
      const res = await fetch(
        "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/review_submit.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...review,
            rating,
          }),
        }
      );

      const data = await res.json();

      if (data.success) {
        await Swal.fire({
          icon: "success",
          title: "Review Submitted!",
          text: "Thank you for your valuable feedback.",
          confirmButtonColor: "#b8860b",
        });

        setReview({
          name: "",
          email: "",
          review: "",
        });

        setRating(5);
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: data.message,
        });
      }
    } catch {
      Swal.fire({
        icon: "error",
        title: "Server Error",
        text: "Unable to connect to server.",
      });
    }

    setSendingReview(false);
  };
  return (
    <>
      <PageHero title="Get in Touch" subtitle="We'd love to hear from you." />
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid md:grid-cols-4 gap-5 mb-12">
          {[

            {
              i: MapPin,
              t: "Visit Us",
              d: "23 Beauty Lane, Karachi, Pakistan",
            },
            {
              i: Phone,
              t: "Call Us",
              d: "+92 300 1234567",
            },
            {
              i: Mail,
              t: "Email",
              d: "elegancesalon123.pk@gmail.com",
            },
            {
              i: Clock,
              t: "Hours",
              d: "Monday - Sunday | 9:00 AM - 8:00 PM",
            },

          ].map(({ i: Icon, t, d }) => (
            <div key={t} className="card-lift bg-card border rounded-2xl p-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-blush/50 grid place-items-center mb-3"><Icon className="w-5 h-5 text-primary" /></div>
              <h3 className="font-display text-lg text-primary">{t}</h3>
              <p className="text-sm text-muted-foreground mt-1">{d}</p>
            </div>
          ))}
        </div>

        <div className="max-w-7xl mx-auto px-5 lg:px-8 grid md:grid-cols-2 gap-8">
          <div className="rounded-3xl overflow-hidden border h-[420px]">
            <iframe title="map" className="w-full h-full" src="https://www.openstreetmap.org/export/embed.html?bbox=74.30%2C31.50%2C74.40%2C31.58&layer=mapnik" />
          </div>
          <form onSubmit={submitContact} className="bg-card border rounded-3xl p-7 space-y-4">
            <h3 className="font-display text-2xl text-primary">Send a Message</h3>

            <input
              required
              placeholder="Your name"
              value={contact.name}
              onChange={(e) => setContact({ ...contact, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border bg-background"
            />

            <input
              required
              type="email"
              placeholder="Email"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border bg-background"
            />

            <input
              placeholder="Phone"
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border bg-background"
            />

            <input
              placeholder="Subject"
              value={contact.subject}
              onChange={(e) => setContact({ ...contact, subject: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border bg-background"
            />

            <textarea
              required
              rows={4}
              placeholder="Your message"
              value={contact.message}
              onChange={(e) => setContact({ ...contact, message: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border bg-background"
            />

            <button
              disabled={sendingMessage}
              className="btn-gold rounded-full px-7 py-3 font-semibold w-full disabled:opacity-60"
            >
              {sendingMessage ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>

        <div className="max-w-3xl mx-auto px-5 mt-16">
          <div className="bg-gradient-to-br from-blush/30 to-accent/20 rounded-3xl p-8">
            <h3 className="font-display text-2xl text-primary text-center">Leave a Review</h3>
            <div className="flex justify-center gap-1 my-4">
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} onClick={() => setRating(n)} type="button"><Star className={`w-7 h-7 ${n <= rating ? "fill-accent text-accent" : "text-muted"}`} /></button>
              ))}
            </div>
            <form onSubmit={submitReview} className="space-y-3">
              <input
                required
                placeholder="Your name"
                value={review.name}
                onChange={(e) => setReview({ ...review, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border bg-background"
              />

              <input
                type="email"
                placeholder="Email optional"
                value={review.email}
                onChange={(e) => setReview({ ...review, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border bg-background"
              />

              <textarea
                required
                rows={3}
                placeholder="Share your experience..."
                value={review.review}
                onChange={(e) => setReview({ ...review, review: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border bg-background"
              />

              <button
                disabled={sendingReview}
                className="mt-3 btn-gold rounded-full px-7 py-3 font-semibold w-full disabled:opacity-60"
              >
                {sendingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
