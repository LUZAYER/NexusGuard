"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshAuthToken,
  registerUser,
  updateCurrentUser,
} from "@/lib/api";

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  role_display_name?: string;
  avatar?: string;
  department?: string;
  created_at?: string;
  last_login?: string;
  phone?: string;
  permissions: string[];
}

export type OperatorPreset = "reyazul" | "sadia" | "badol" | "rafi" | "manager";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signup: (full_name: string, email: string, password: string, company?: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateProfile: (updatedData: Partial<AuthUser>) => Promise<AuthUser>;
  quickLogin: (preset: OperatorPreset) => Promise<AuthUser>;
  switchAnalyst: (preset: OperatorPreset) => Promise<AuthUser>;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  allAnalysts: AuthUser[];
}

export const PRESET_USERS: Record<OperatorPreset, AuthUser> = {
  reyazul: {
    id: "preset_reyazul",
    email: "reyazul.islam@sentinelflow.demo",
    full_name: "Reyazul Islam",
    role: "admin",
    role_display_name: "Administrator & Lead Forensic Architect",
    avatar: "RI",
    department: "Executive & Fraud Architecture",
    permissions: ["*"],
  },
  sadia: {
    id: "preset_sadia",
    email: "sadia.jannat@sentinelflow.demo",
    full_name: "Sadia Jannat",
    role: "fraud_analyst",
    role_display_name: "Senior Fraud Analyst",
    avatar: "SJ",
    department: "AML & Financial Crime Investigations",
    permissions: ["dashboard:read", "transactions:read", "alerts:read", "alerts:write", "cases:read", "cases:write"],
  },
  badol: {
    id: "preset_badol",
    email: "mohammad.badol@sentinelflow.demo",
    full_name: "Mohammad Badol",
    role: "security_analyst",
    role_display_name: "Security Analyst & Graph Forensics",
    avatar: "MB",
    department: "Applied AI & Graph Research",
    permissions: ["dashboard:read", "transactions:read", "walletguard:read", "network:read", "audit:read"],
  },
  rafi: {
    id: "preset_rafi",
    email: "rafi.mahmud@sentinelflow.demo",
    full_name: "Rafi Mahmud",
    role: "fraud_analyst",
    role_display_name: "Fraud & Risk Operations Analyst",
    avatar: "RM",
    department: "Real-Time Surveillance",
    permissions: ["dashboard:read", "transactions:read", "alerts:read", "alerts:write", "cases:read", "cases:write"],
  },
  manager: {
    id: "preset_manager",
    email: "manager@sentinelflow.demo",
    full_name: "Farzana Karim",
    role: "ops_manager",
    role_display_name: "Operations Manager (Read-Only)",
    avatar: "FK",
    department: "Compliance & Operations Oversight",
    permissions: ["dashboard:read", "transactions:read", "alerts:read", "cases:read", "reports:read", "audit:read"],
  },
};

const DEMO_SEED_PASSCODE = "SentinelDemo#2026";

function normalizeUser(raw: any): AuthUser {
  const fullName: string = raw.full_name || raw.email || "Operator";
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((p: string) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return {
    id: String(raw.id),
    email: raw.email,
    full_name: fullName,
    role: raw.role || "fraud_analyst",
    role_display_name: raw.role_display_name || raw.role || "Operator",
    department: raw.department || "Financial Crime Operations",
    avatar: raw.avatar || initials || "OP",
    created_at: raw.created_at,
    last_login: raw.last_login_at || "Active session",
    permissions: Array.isArray(raw.permissions) ? raw.permissions : [],
  };
}

function persistSession(accessToken: string, refreshToken: string | undefined, user: AuthUser) {
  localStorage.setItem("nexusguard_token", accessToken);
  if (refreshToken) {
    localStorage.setItem("nexusguard_refresh_token", refreshToken);
  }
  localStorage.setItem("nexusguard_user", JSON.stringify(user));
}

function clearSessionStorage() {
  localStorage.removeItem("nexusguard_token");
  localStorage.removeItem("nexusguard_refresh_token");
  localStorage.removeItem("nexusguard_user");
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const clearLocalAuth = useCallback(() => {
    clearSessionStorage();
    setUser(null);
    setToken(null);
  }, []);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const storedToken = localStorage.getItem("nexusguard_token");
      if (!storedToken) {
        if (active) setIsLoading(false);
        return;
      }
      try {
        const me = await getCurrentUser();
        if (!active) return;
        const norm = normalizeUser(me);
        setToken(storedToken);
        setUser(norm);
        localStorage.setItem("nexusguard_user", JSON.stringify(norm));
      } catch {
        // Attempt refresh token exchange before clearing session
        const storedRefresh = localStorage.getItem("nexusguard_refresh_token") || undefined;
        try {
          const refreshed = await refreshAuthToken(storedRefresh);
          if (!active) return;
          const norm = normalizeUser(refreshed.user);
          persistSession(refreshed.access_token, refreshed.refresh_token, norm);
          setToken(refreshed.access_token);
          setUser(norm);
        } catch {
          if (active) clearLocalAuth();
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    restoreSession();

    const onUnauthorized = () => {
      clearLocalAuth();
    };
    window.addEventListener("nexusguard:unauthorized", onUnauthorized);
    return () => {
      active = false;
      window.removeEventListener("nexusguard:unauthorized", onUnauthorized);
    };
  }, [clearLocalAuth]);

  const login = async (email: string, password: string): Promise<AuthUser> => {
    setIsLoading(true);
    try {
      const resp = await loginUser({ email: email.trim(), password });
      const norm = normalizeUser(resp.user);
      persistSession(resp.access_token, resp.refresh_token, norm);
      setToken(resp.access_token);
      setUser(norm);
      return norm;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (
    full_name: string,
    email: string,
    password: string,
    company?: string
  ): Promise<AuthUser> => {
    setIsLoading(true);
    try {
      const resp = await registerUser({
        full_name: full_name.trim(),
        email: email.trim(),
        password,
        department: company?.trim() || "Financial Crime Operations",
      });
      const norm = normalizeUser(resp.user);
      persistSession(resp.access_token, resp.refresh_token, norm);
      setToken(resp.access_token);
      setUser(norm);
      return norm;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await logoutUser();
    clearLocalAuth();
  };

  const updateProfile = async (updatedData: Partial<AuthUser>): Promise<AuthUser> => {
    if (!user) throw new Error("No authenticated user");
    const updated = await updateCurrentUser({
      full_name: updatedData.full_name,
      department: updatedData.department,
    });
    const norm = normalizeUser(updated);
    setUser(norm);
    localStorage.setItem("nexusguard_user", JSON.stringify(norm));
    return norm;
  };

  const quickLogin = async (preset: OperatorPreset): Promise<AuthUser> => {
    const target = PRESET_USERS[preset];
    if (!target) throw new Error("Unknown operator preset");
    return login(target.email, DEMO_SEED_PASSCODE);
  };

  const switchAnalyst = async (preset: OperatorPreset): Promise<AuthUser> => {
    return quickLogin(preset);
  };

  const hasPermission = useCallback(
    (permission: string): boolean => {
      if (!user) return false;
      if (user.role === "admin") return true;
      return user.permissions.includes(permission) || user.permissions.includes("*");
    },
    [user]
  );

  const hasRole = useCallback(
    (role: string): boolean => {
      if (!user) return false;
      return user.role === role || user.role === "admin";
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        signup,
        logout,
        updateProfile,
        quickLogin,
        switchAnalyst,
        hasPermission,
        hasRole,
        allAnalysts: Object.values(PRESET_USERS),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
