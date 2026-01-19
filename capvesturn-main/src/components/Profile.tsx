import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  User,
  Mail,
  Phone,
  Calendar,
  CreditCard,
  MapPin,
  Pencil,
  Save,
  X,
  LogOut,
} from "lucide-react";

/* =========================
   TYPES
========================= */

interface ProfileData {
  email: string;
  fullName: string;
  phone: string;
  dateOfBirth: string;
  pan: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  riskProfile: string;
  bankName?: string;
  accountNumber?: string;
  ifsc?: string;
  upi?: string;
  occupation?: string;
  gender?: string;
}

/* =========================
   COMPONENT
========================= */

const ProfilePage: React.FC = () => {
  const { user, logout, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState<ProfileData>({
    email: user?.email || "",
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    dateOfBirth: user?.dateOfBirth || "",
    pan: user?.pan || "",
    addressLine1: user?.addressLine1 || "",
    addressLine2: user?.addressLine2 || "",
    city: user?.city || "",
    state: user?.state || "",
    pincode: user?.pincode || "",
    riskProfile: user?.riskProfile || "",
    bankName: user?.bankName || "",
    accountNumber: user?.accountNumber || "",
    ifsc: user?.ifsc || "",
    upi: user?.upi || "",
    occupation: user?.occupation || "",
    gender: user?.gender || "",
  });

  const handleChange = (key: keyof ProfileData, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    const success = await updateProfile(profile);
    if (success) setIsEditing(false);
  };

  const handleCancel = () => {
    setProfile({
      email: user?.email || "",
      fullName: user?.fullName || "",
      phone: user?.phone || "",
      dateOfBirth: user?.dateOfBirth || "",
      pan: user?.pan || "",
      addressLine1: user?.addressLine1 || "",
      addressLine2: user?.addressLine2 || "",
      city: user?.city || "",
      state: user?.state || "",
      pincode: user?.pincode || "",
      riskProfile: user?.riskProfile || "",
      bankName: user?.bankName || "",
      accountNumber: user?.accountNumber || "",
      ifsc: user?.ifsc || "",
      upi: user?.upi || "",
      occupation: user?.occupation || "",
      gender: user?.gender || "",
    });
    setIsEditing(false);
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-32">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Profile</h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-red-600 text-sm"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>

        {/* Profile Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ProfileItem label="Full Name" icon={<User />} editable={isEditing} value={profile.fullName} onChange={(v) => handleChange("fullName", v)} />
          <ProfileItem label="Email" icon={<Mail />} value={profile.email} />
          <ProfileItem label="Phone" icon={<Phone />} editable={isEditing} value={profile.phone} onChange={(v) => handleChange("phone", v)} />
          <ProfileItem
  label="Date of Birth"
  icon={<Calendar />}
  editable={isEditing}
  value={
    profile.dateOfBirth
      ? profile.dateOfBirth.split("T")[0] // 👈 removes time
      : ""
  }
  onChange={(v) => handleChange("dateOfBirth", v)}
/>

          <ProfileItem label="Gender" icon={<User />} editable={isEditing} value={profile.gender || ""} onChange={(v) => handleChange("gender", v)} />
          <ProfileItem label="Occupation" icon={<User />} editable={isEditing} value={profile.occupation || ""} onChange={(v) => handleChange("occupation", v)} />

          <ProfileItem label="Address Line 1" icon={<MapPin />} editable={isEditing} value={profile.addressLine1} onChange={(v) => handleChange("addressLine1", v)} />
          <ProfileItem label="Address Line 2" icon={<MapPin />} editable={isEditing} value={profile.addressLine2 || ""} onChange={(v) => handleChange("addressLine2", v)} />
          <ProfileItem label="City" icon={<MapPin />} editable={isEditing} value={profile.city} onChange={(v) => handleChange("city", v)} />
          <ProfileItem label="State" icon={<MapPin />} editable={isEditing} value={profile.state} onChange={(v) => handleChange("state", v)} />
          <ProfileItem label="Pincode" icon={<MapPin />} editable={isEditing} value={profile.pincode} onChange={(v) => handleChange("pincode", v)} />

          <ProfileItem label="PAN" icon={<CreditCard />} value={profile.pan} />
          <ProfileItem label="Risk Profile" icon={<User />} value={profile.riskProfile} />

          <ProfileItem label="Bank Name" icon={<CreditCard />} editable={isEditing} value={profile.bankName || ""} onChange={(v) => handleChange("bankName", v)} />
          <ProfileItem label="Account Number" icon={<CreditCard />} editable={isEditing} value={profile.accountNumber || ""} onChange={(v) => handleChange("accountNumber", v)} />
          <ProfileItem label="IFSC" icon={<CreditCard />} editable={isEditing} value={profile.ifsc || ""} onChange={(v) => handleChange("ifsc", v)} />
          <ProfileItem label="UPI ID" icon={<CreditCard />} editable={isEditing} value={profile.upi || ""} onChange={(v) => handleChange("upi", v)} />
        </div>
      </div>

      {/* ✅ STICKY ACTION BAR ABOVE BOTTOM NAV */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t p-4 flex justify-center gap-3">
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2"
          >
            <Pencil size={18} /> Edit Profile
          </button>
        ) : (
          <>
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2"
            >
              <Save size={18} /> Save
            </button>
            <button
              onClick={handleCancel}
              className="bg-gray-300 px-6 py-2 rounded-lg flex items-center gap-2"
            >
              <X size={18} /> Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
};

/* =========================
   PROFILE ITEM
========================= */

interface ProfileItemProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  editable?: boolean;
  onChange?: (val: string) => void;
}

const ProfileItem: React.FC<ProfileItemProps> = ({
  label,
  value,
  icon,
  editable = false,
  onChange,
}) => (
  <div className="flex items-center gap-3 bg-gray-50 rounded p-3">
    <div className="text-blue-600">{icon}</div>
    <div className="w-full">
      <p className="text-gray-500 text-sm">{label}</p>
      {editable ? (
        <input
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="w-full border rounded px-2 py-1 text-sm"
        />
      ) : (
        <p className="text-gray-900 font-medium">{value || "-"}</p>
      )}
    </div>
  </div>
);

export default ProfilePage;
