import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { Camera, Edit, Save, X, User, Mail, Phone, MapPin } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/receptionist/profile")({
  component: ReceptionistProfile,
});

const BASE =
  "http://localhost/elegance-salon-suite-03-main/elegance-salon-suite-03-main/backend";

function ReceptionistProfile() {
  const { user } = useAuth();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const loadProfile = () => {
    if (!user?.id) return;

    fetch(`${BASE}/receptionist/get_profile.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: user.id }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setProfile(data.user);
          setName(data.user.name || "");
          setPhone(data.user.phone || "");
          setAddress(data.user.address || "");
        }
      });
  };

  useEffect(() => {
    loadProfile();
  }, [user]);

  const cancelEdit = () => {
    setEditMode(false);
    setImage(null);
    setName(profile.name || "");
    setPhone(profile.phone || "");
    setAddress(profile.address || "");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("user_id", String(user?.id));
    formData.append("name", name);
    formData.append("phone", phone);
    formData.append("address", address);

    if (image) {
      formData.append("profile_image", image);
    }

    const res = await fetch(`${BASE}/receptionist/update_profile.php`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    if (data.success) {
      Swal.fire({
        icon: "success",
        title: "Updated",
        text: "Receptionist profile updated successfully.",
        confirmButtonColor: "#d8a04d",
      });

      setEditMode(false);
      setImage(null);
      loadProfile();
    } else {
      Swal.fire("Error", data.message || "Update failed", "error");
    }
  };

  if (!profile) return <div className="p-6">Loading...</div>;

  const profileImage = profile.profile_image
    ? `${BASE}/${profile.profile_image}`
    : null;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border bg-gradient-to-r from-white to-[#fcf6ef] p-7 shadow-sm">
        <p className="text-sm text-[#d8a04d] font-medium">
          Receptionist Profile
        </p>

        <h2 className="font-display text-4xl text-primary mt-1">
          Manage Profile
        </h2>

        <p className="text-muted-foreground mt-2">
          Update your personal details and profile image.
        </p>
      </div>

      <form onSubmit={submit} className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white border rounded-3xl p-8 text-center shadow-sm">
          <div className="mx-auto w-36 h-36 rounded-full overflow-hidden bg-muted border-4 border-[#d8a04d] flex items-center justify-center">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-20 h-20 text-muted-foreground" />
            )}
          </div>

          <h3 className="mt-5 text-3xl font-display text-primary">
            {profile.name}
          </h3>

          <p className="text-muted-foreground mt-1">{profile.email}</p>

          <span className="inline-flex mt-4 px-4 py-1 rounded-full text-sm bg-green-100 text-green-700">
            Receptionist
          </span>

          {editMode && (
            <div className="mt-5">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => setImage(e.target.files?.[0] || null)}
              />

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full border rounded-xl px-4 py-3 text-sm flex items-center justify-center gap-2 hover:bg-[#fcf7f2] transition"
              >
                <Camera className="w-4 h-4" />
                {image ? image.name : "Choose Image"}
              </button>
            </div>
          )}

          {!editMode && (
            <button
              type="button"
              onClick={() => setEditMode(true)}
              className="mt-5 w-full bg-[#d8a04d] text-white rounded-xl px-5 py-3 font-semibold flex items-center justify-center gap-2 hover:shadow-lg transition"
            >
              <Edit className="w-4 h-4" />
              Edit Profile
            </button>
          )}
        </div>

        <div className="lg:col-span-2 bg-white border rounded-3xl p-8 shadow-sm">
          <h3 className="text-2xl font-display text-primary mb-6">
            Profile Details
          </h3>

          <div className="grid md:grid-cols-2 gap-4">
            <Field icon={User} label="Full Name">
              <input
                required
                disabled={!editMode}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-2 w-full outline-none bg-transparent font-medium text-primary disabled:opacity-70"
              />
            </Field>

            <Field icon={Mail} label="Email">
              <input
                disabled
                value={profile.email}
                className="mt-2 w-full outline-none bg-transparent font-medium text-primary opacity-70"
              />
            </Field>

            <Field icon={Phone} label="Phone">
              <input
                disabled={!editMode}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-2 w-full outline-none bg-transparent font-medium text-primary disabled:opacity-70"
              />
            </Field>

            <Field icon={MapPin} label="Address">
              <input
                disabled={!editMode}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-2 w-full outline-none bg-transparent font-medium text-primary disabled:opacity-70"
              />
            </Field>
          </div>

          {editMode && (
            <div className="flex flex-wrap gap-3 mt-6">
              <button className="bg-[#5a3049] text-white rounded-full px-6 py-3 font-semibold flex items-center gap-2 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                <Save className="w-4 h-4" />
                Save Changes
              </button>

              <button
                type="button"
                onClick={cancelEdit}
                className="border rounded-full px-6 py-3 font-semibold flex items-center gap-2 hover:bg-[#fcf7f2] transition"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

function Field({ icon: Icon, label, children }: any) {
  return (
    <div className="border rounded-2xl p-4 bg-background hover:bg-[#fcf7f2] transition">
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon size={17} />
        {label}
      </label>
      {children}
    </div>
  );
}