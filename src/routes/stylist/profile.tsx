import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import Swal from "sweetalert2";
import {
  User,
  Upload,
  Save,
  Mail,
  Phone,
  Scissors,
  Award,
  MapPin,
} from "lucide-react";

export const Route = createFileRoute("/stylist/profile")({
  component: StylistProfile,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

function StylistProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const loadProfile = () => {
    if (!user?.stylist_id) return;

    fetch(`${BASE}/stylist/get_profile.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stylist_id: user.stylist_id }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setProfile(data.profile);
      });
  };

  useEffect(() => {
    loadProfile();
  }, [user]);

  const updateProfile = async () => {
    const res = await fetch(`${BASE}/stylist/update_profile.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire("Updated", "Profile updated successfully", "success");
      loadProfile();
    } else {
      Swal.fire("Error", data.message || "Update failed", "error");
    }
  };

  const uploadImage = async () => {
    if (!imageFile || !profile?.id) {
      Swal.fire("Select Image", "Please select image first", "warning");
      return;
    }

    const formData = new FormData();
    formData.append("id", profile.id);
    formData.append("image", imageFile);

    const res = await fetch(`${BASE}/stylist/upload_image.php`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire("Uploaded", "Profile image updated", "success");
      setImageFile(null);
      loadProfile();
    } else {
      Swal.fire("Error", data.message || "Image upload failed", "error");
    }
  };

  if (!profile) return <div>Loading...</div>;

  const imageUrl = profile.image
    ? `${BASE}/uploads/stylists/${profile.image}`
    : null;

  return (
    <div className="space-y-6">

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-card border rounded-3xl p-8 text-center shadow-sm">
          <div className="mx-auto w-36 h-36 rounded-full overflow-hidden bg-muted border-4 border-[#d8a04d] flex items-center justify-center">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-20 h-20 text-muted-foreground" />
            )}
          </div>

          <h3 className="mt-5 text-3xl font-display text-primary">
            {profile.name || "Stylist"}
          </h3>

          <p className="text-muted-foreground mt-1">
            {profile.specialty || "Professional Stylist"}
          </p>

          <span className="inline-flex mt-4 px-4 py-1 rounded-full text-sm bg-green-100 text-green-700">
            {profile.status || "Active"}
          </span>

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="mt-5 w-full border rounded-xl p-2 text-sm"
          />

          <button
            onClick={uploadImage}
            className="mt-3 w-full bg-[#d8a04d] text-white py-3 rounded-xl flex items-center justify-center gap-2"
          >
            <Upload size={18} />
            Change Photo
          </button>
        </div>

        <div className="lg:col-span-2 bg-card border rounded-3xl p-8 shadow-sm">
          <h3 className="text-2xl font-display text-primary mb-6">
            Profile Details
          </h3>

          <div className="grid md:grid-cols-2 gap-4">
            <Field
              icon={User}
              label="Full Name"
              value={profile.name}
              onChange={(v: string) => setProfile({ ...profile, name: v })}
            />

            <Field
              icon={Mail}
              label="Email"
              value={profile.email}
              disabled
              onChange={() => {}}
            />

            <Field
              icon={Phone}
              label="Phone"
              value={profile.phone}
              onChange={(v: string) => setProfile({ ...profile, phone: v })}
            />

            <Field
              icon={Scissors}
              label="Specialty"
              value={profile.specialty}
              onChange={(v: string) =>
                setProfile({ ...profile, specialty: v })
              }
            />

            <Field
              icon={Award}
              label="Experience"
              type="number"
              value={profile.experience}
              onChange={(v: string) =>
                setProfile({ ...profile, experience: v })
              }
            />

            <div className="border rounded-2xl p-4 bg-background">
              <label className="text-sm text-muted-foreground">Gender</label>
              <select
                value={profile.gender || ""}
                onChange={(e) =>
                  setProfile({ ...profile, gender: e.target.value })
                }
                className="mt-2 w-full outline-none bg-transparent font-medium text-primary"
              >
                <option value="">Select Gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>

            <div className="border rounded-2xl p-4 bg-background">
              <label className="text-sm text-muted-foreground">Status</label>
              <select
                value={profile.status || "Active"}
                onChange={(e) =>
                  setProfile({ ...profile, status: e.target.value })
                }
                className="mt-2 w-full outline-none bg-transparent font-medium text-primary"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            <Field
              icon={MapPin}
              label="Address"
              value={profile.address}
              onChange={(v: string) => setProfile({ ...profile, address: v })}
            />

            <div className="md:col-span-2 border rounded-2xl p-4 bg-background">
              <label className="text-sm text-muted-foreground">Bio</label>
              <textarea
                value={profile.bio || ""}
                onChange={(e) =>
                  setProfile({ ...profile, bio: e.target.value })
                }
                className="mt-2 w-full min-h-24 outline-none bg-transparent font-medium text-primary resize-none"
                placeholder="Write about yourself..."
              />
            </div>

            <button
              onClick={updateProfile}
              className="md:col-span-2 bg-[#5a3049] text-white py-3 rounded-xl flex items-center justify-center gap-2"
            >
              <Save size={18} />
              Save Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, label, value, onChange, disabled, type = "text" }: any) {
  return (
    <div className="border rounded-2xl p-4 bg-background">
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon size={17} />
        {label}
      </label>

      <input
        type={type}
        value={value || ""}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-2 w-full outline-none bg-transparent font-medium text-primary ${
          disabled ? "opacity-70 cursor-not-allowed" : ""
        }`}
      />
    </div>
  );
}