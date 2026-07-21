import { backend } from "@/api/backendClient";
import { demoAuth } from "@/api/demoAuth";

const LATENCY = 250;
export const delay = (value) => new Promise((resolve) => setTimeout(() => resolve(value), LATENCY));
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const nowIso = () => new Date().toISOString();

function readTable(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeTable(key, rows) {
  localStorage.setItem(key, JSON.stringify(rows));
}

export const TABLES = {
  users: "STYLO_db_users",
  serviceProviders: "STYLO_db_serviceproviders",
  bookings: "STYLO_db_bookings",
  favorites: "STYLO_db_favorites",
};

const TOKEN_KEY = "STYLO_auth_token";
const USER_KEY = "STYLO_auth_user";
const PENDING_REG_KEY = "STYLO_pending_registration";

function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setStoredUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearStoredUser() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

function createAuthError(type, message) {
  const err = new Error(message || "Authentication failed");
  err.type = type;
  return err;
}

function isDemoMode() {
  return typeof window !== "undefined" && window.location.hostname !== "127.0.0.1" && window.location.hostname !== "localhost";
}

function buildProfileFromUser(user, fallbackEmail) {
  const metadata = user?.user_metadata || {};
  const resolvedUserType = user?.user_type || metadata.user_type || "customer";
  const resolvedRole = user?.role || metadata.role || (resolvedUserType === "provider" ? "provider" : resolvedUserType === "admin" ? "admin" : undefined);

  return {
    id: user?.id,
    email: user?.email || fallbackEmail,
    full_name: metadata.full_name || metadata.name || fallbackEmail?.split("@")[0] || "User",
    user_type: resolvedUserType,
    avatar_url: metadata.avatar_url || null,
    phone: metadata.phone || null,
    role: resolvedRole,
  };
}

async function syncProfile(user, fallbackEmail) {
  if (!user?.id) {
    return buildProfileFromUser(user, fallbackEmail);
  }

  return buildProfileFromUser(user, fallbackEmail);
}

function persistSession(session, profile) {
  if (session?.access_token) {
    localStorage.setItem(TOKEN_KEY, session.access_token);
  }
  const normalizedProfile = {
    id: profile?.id || session?.user?.id,
    email: profile?.email || session?.user?.email,
    full_name: profile?.full_name || profile?.name || session?.user?.user_metadata?.full_name || "User",
    user_type: profile?.user_type || "customer",
    avatar_url: profile?.avatar_url || null,
    phone: profile?.phone || null,
    role: profile?.role || session?.user?.role || undefined,
  };
  setStoredUser(normalizedProfile);
  return normalizedProfile;
}

export const base44 = {
  auth: {
    async me() {
      const current = demoAuth.getCurrentUser();
      if (!current) {
        clearStoredUser();
        throw createAuthError("auth_required", "auth_required");
      }

      const profile = await syncProfile(current, current.email);
      const merged = persistSession({ access_token: localStorage.getItem(TOKEN_KEY) || undefined, user: profile }, profile);
      return merged;
    },

    async updateMe(patch) {
      const updated = demoAuth.updateCurrentUser(patch);
      if (!updated) {
        throw createAuthError("auth_required", "auth_required");
      }

      const session = { access_token: localStorage.getItem(TOKEN_KEY) || undefined, user: updated };
      const merged = persistSession(session, updated);
      return merged;
    },

    async loginViaEmailPassword(email, password) {
      const result = demoAuth.signIn(email, password);
      if (!result) {
        throw createAuthError("invalid_credentials", "Invalid login credentials");
      }

      const merged = persistSession({ access_token: result.token, user: result.profile }, result.profile);
      localStorage.setItem("STYLO_selected_role", result.profile.user_type || "customer");
      return { access_token: result.token, user: merged };
    },

    async loginWithProvider(provider, redirectTo = "/") {
      const redirectUrl = `${window.location.origin}${redirectTo}`;
      if (provider === "google") {
        return { pending: true, redirectUrl };
      }
      return { pending: true };
    },

    async register({ email, password }) {
      const result = demoAuth.register({ email, password, full_name: email.split("@")[0], user_type: "customer" });
      if (!result) {
        throw new Error("Registration failed");
      }

      localStorage.setItem(PENDING_REG_KEY, JSON.stringify({ email, password, createdUserId: result.profile?.id || null }));
      return { pending: true, email };
    },

    async resendOtp(email) {
      localStorage.setItem(PENDING_REG_KEY, JSON.stringify({ email }));
      return { sent: true };
    },

    async verifyOtp({ email, otpCode }) {
      if (!otpCode) {
        throw new Error("Invalid or expired code.");
      }

      const result = demoAuth.signIn(email, localStorage.getItem(PENDING_REG_KEY) ? JSON.parse(localStorage.getItem(PENDING_REG_KEY)).password || "" : "");
      if (!result) {
        throw new Error("Invalid or expired code.");
      }

      const merged = persistSession({ access_token: result.token, user: result.profile }, result.profile);
      localStorage.setItem("STYLO_selected_role", result.profile.user_type || "customer");
      localStorage.removeItem(PENDING_REG_KEY);
      return { access_token: result.token, user: merged };
    },

    setToken(token) {
      localStorage.setItem(TOKEN_KEY, token);
      const user = getStoredUser();
      if (!user?.email && token) {
        setStoredUser({ email: token, full_name: token.split("@")[0] || token });
      }
    },

    async resetPasswordRequest(email) {
      const ok = demoAuth.updatePassword(email, "password123");
      if (!ok) {
        throw new Error("No demo account found for this email");
      }
      return { success: true };
    },

    async resetPassword({ resetToken, newPassword }) {
      if (!resetToken) {
        throw new Error("This reset link is invalid or has expired.");
      }
      const user = getStoredUser();
      if (!user?.email) {
        throw new Error("No active user");
      }
      demoAuth.updatePassword(user.email, newPassword);
      return { success: true, user: { email: user.email } };
    },

    async logout(redirectTo = "/") {
      demoAuth.signOut();
      clearStoredUser();
      window.location.href = redirectTo;
    },
  },

  functions: {
    async invoke(name, payload) {
      if (name === "createBookingCheckout") {
        return { simulated: true, bookingId: payload.bookingId };
      }
      return { ok: true };
    },
  },
};

export async function UploadFile({ file }) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return { file_url: dataUrl };
}

export async function SendEmail(_payload) {
  return { sent: true };
}

export { readTable, writeTable };


