import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";

const STORAGE_KEY = "freelancing_app_auth";

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw);
    return { token: parsed?.token || null, user: parsed?.user || null };
  } catch {
    return { token: null, user: null };
  }
}

function persist({ token, user }) {
  if (!token) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => loadStored().token);
  const [user, setUser] = useState(() => loadStored().user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    persist({ token, user });
  }, [token, user]);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await apiRequest("/me", { token });
        if (cancelled) return;
        setUser(data?.user || null);
      } catch {
        if (cancelled) return;
        setToken(null);
        setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const value = useMemo(() => {
    return {
      token,
      user,
      loading,
      isAuthed: Boolean(token),
      async login({ username, password }) {
        const data = await apiRequest("/auth/login", {
          method: "POST",
          body: { username, password },
        });
        setToken(data.token);
        setUser(data.user || null);
        return data;
      },
      async signup({ username, password, role }) {
        const data = await apiRequest("/auth/signup", {
          method: "POST",
          body: { username, password, role },
        });
        return data;
      },
      logout() {
        setToken(null);
        setUser(null);
      },
    };
  }, [token, user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

