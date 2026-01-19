const API_URL = "http://localhost:5000/api/profile";

export async function getProfile() {
  const res = await fetch(API_URL, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}

export async function updateProfile(profile: any) {
  const res = await fetch(API_URL, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(profile),
  });

  if (!res.ok) throw new Error("Failed to update profile");
  return res.json(); // 👈 updated profile
}
