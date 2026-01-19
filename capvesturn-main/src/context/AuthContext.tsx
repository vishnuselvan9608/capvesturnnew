import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

/* =========================
   TYPES
========================= */

export type User = {
  id: string;
  email?: string;
  phone?: string;
  fullName: string;
  dateOfBirth?: string;
  pan?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  riskProfile?: string;
  bankName?: string;
  accountNumber?: string;
  ifsc?: string;
  upi?: string;
  occupation?: string;
  gender?: string;
};

export type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (phone: string, password: string) => Promise<void>;
  signup: (data: Record<string, any>) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<boolean>;
  logout: () => void;
};

/* =========================
   CONTEXT
========================= */

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

/* =========================
   PROVIDER
========================= */

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
  }, []);

  /* LOGIN */
  const login = async (phone: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);
    } finally {
      setLoading(false);
    }
  };

  /* SIGNUP */
  const signup = async (form: Record<string, any>) => {
  setLoading(true);
  setError(null);
  try {
    // Format dateOfBirth to remove the time zone and keep only the date

    const res = await fetch("http://localhost:5000/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Signup failed");

    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("token", data.token);
  } finally {
    setLoading(false);
  }
};


  /* ✅ UPDATE PROFILE (THIS WAS MISSING) */
  const updateProfile = async (data: Partial<User>) => {
    try {
      const res = await fetch("http://localhost:5000/api/profile/update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Update failed");

      setUser((prev) => {
        const updated = { ...prev, ...data } as User;
        localStorage.setItem("user", JSON.stringify(updated));
        return updated;
      });

      return true;
    } catch (err) {
      console.error(err);
      alert("Profile update failed");
      return false;
    }
  };

  /* LOGOUT */
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        signup,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
