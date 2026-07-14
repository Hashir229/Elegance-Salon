import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Clock,
  Save,
  Send,
} from "lucide-react";

export const Route = createFileRoute("/admin/settings")({
  component: Settings,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/admin";

const defaultSettings = {
  salon_name: "",
  contact_email: "",
  phone: "",
  address: "",
  currency: "PKR",
  opening_time: "09:00",
  closing_time: "21:00",
  salon_logo: "",
};

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const logoUrl = settings.salon_logo
    ? `http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend/${settings.salon_logo}`
    : "";

  const fetchSettings = async () => {
    try {
      const response = await fetch(`${BASE}/get_settings.php`);
      const data = await response.json();

      if (data.success && data.settings) {
        setSettings({
          ...defaultSettings,
          ...data.settings,
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to load settings.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const saveSettings = async () => {
    if (!settings.salon_name || !settings.contact_email || !settings.phone) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Salon name, email and phone are required.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const response = await fetch(`${BASE}/update_settings.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(settings),
    });

    const data = await response.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Settings Saved",
        text: "Salon settings updated successfully.",
        confirmButtonColor: "#d8a04d",
      });
    } else {
      Swal.fire("Error", data.message || "Settings update failed", "error");
    }
  };
  const uploadLogo = async () => {
    if (!logoFile) {
      Swal.fire({
        icon: "warning",
        title: "Select Logo",
        text: "Please choose a salon logo first.",
        confirmButtonColor: "#d8a04d",
      });
      return;
    }

    const formData = new FormData();
    formData.append("salon_logo", logoFile);

    const response = await fetch(
      `${BASE}/upload_logo.php`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Logo Uploaded",
        text: "Salon logo updated successfully.",
        confirmButtonColor: "#d8a04d",
      });

      fetchSettings();
      setLogoFile(null);
    } else {
      Swal.fire("Error", data.message || "Upload failed", "error");
    }
  };

  const sendTestEmail = async () => {
    if (!settings.contact_email) {
      Swal.fire("Email Missing", "Please enter contact email first.", "warning");
      return;
    }

    const response = await fetch(`${BASE}/send_test_email.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: settings.contact_email,
      }),
    });

    const data = await response.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Email Sent",
        text: "Test email sent successfully.",
        confirmButtonColor: "#d8a04d",
      });
    } else {
      Swal.fire("Error", data.message || "Email failed", "error");
    }
  };

  if (loading) {
    return <div className="text-muted-foreground">Loading settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <p className="text-sm text-[#d8a04d] font-medium">Admin Settings</p>

        <h2 className="font-display text-4xl text-primary mt-1">
          Salon Settings
        </h2>

        <p className="text-muted-foreground mt-2">
          Manage salon information, contact details and business hours.
        </p>
      </div>

      <Section title="Salon Information" icon={Building2}>
        <div className="mb-6 flex items-center gap-6">

          {logoUrl ? (
            <img
              src={logoUrl}
              className="w-28 h-28 rounded-3xl object-cover border-4 border-[#d8a04d]"
            />
          ) : (
            <div className="w-28 h-28 rounded-3xl bg-[#fbefe8] border-4 border-[#d8a04d] flex items-center justify-center text-[#5a3049] font-bold">
              LOGO
            </div>
          )}

          <div className="space-y-3">

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
            />

            <button
              type="button"
              onClick={uploadLogo}
              className="btn-gold rounded-full px-5 py-2 font-semibold"
            >
              Upload Logo
            </button>

          </div>

        </div>
        <div className="grid md:grid-cols-2 gap-5">
          <Input
            label="Salon Name"
            value={settings.salon_name}
            onChange={(v: string) =>
              setSettings({ ...settings, salon_name: v })
            }
          />

          <div>
            <label className="text-sm font-medium">Currency</label>
            <select
              className="mt-2 w-full px-4 py-3 rounded-xl border bg-background"
              value={settings.currency}
              onChange={(e) =>
                setSettings({ ...settings, currency: e.target.value })
              }
            >
              <option>PKR</option>
              <option>USD</option>
            </select>
          </div>
        </div>
      </Section>

      <Section title="Contact Information" icon={Mail}>
        <div className="grid md:grid-cols-2 gap-5">
          <Input
            label="Email"
            value={settings.contact_email}
            onChange={(v: string) =>
              setSettings({ ...settings, contact_email: v })
            }
          />

          <Input
            label="Phone"
            value={settings.phone}
            onChange={(v: string) => setSettings({ ...settings, phone: v })}
          />
        </div>

        <div className="mt-5">
          <label className="text-sm font-medium">Address</label>
          <textarea
            rows={3}
            className="mt-2 w-full px-4 py-3 rounded-xl border bg-background"
            value={settings.address}
            onChange={(e) =>
              setSettings({ ...settings, address: e.target.value })
            }
          />
        </div>
      </Section>

      <Section title="Business Hours" icon={Clock}>
        <div className="grid md:grid-cols-2 gap-5">
          <Input
            label="Opening Time"
            type="time"
            value={settings.opening_time}
            onChange={(v: string) =>
              setSettings({ ...settings, opening_time: v })
            }
          />

          <Input
            label="Closing Time"
            type="time"
            value={settings.closing_time}
            onChange={(v: string) =>
              setSettings({ ...settings, closing_time: v })
            }
          />
        </div>
      </Section>

      <div className="flex flex-wrap gap-4">
        <button
          onClick={saveSettings}
          className="bg-[#5a3049] text-white rounded-full px-8 py-3 font-semibold flex items-center gap-2 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <Save className="w-5 h-5" />
          Save Settings
        </button>

        <button
          onClick={sendTestEmail}
          className="border border-[#d8a04d] rounded-full px-8 py-3 font-semibold flex items-center gap-2 transition-all duration-300 hover:bg-[#d8a04d] hover:text-white hover:shadow-lg hover:scale-105 active:scale-95"
        >
          
          <Mail className="w-5 h-5" />
          Verify Email Setup
        </button>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }: any) {
  return (
    <div className="bg-white border border-[#ecdcc9] rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-300">
      <h3 className="font-semibold text-lg mb-5 flex items-center gap-2 text-primary">
        <Icon className="w-5 h-5 text-[#d8a04d]" />
        {title}
      </h3>

      {children}
    </div>
  );
}

function Input({ label, value, onChange, type = "text" }: any) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>

      <input
        type={type}
        className="mt-2 w-full px-4 py-3 rounded-xl border bg-background"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}