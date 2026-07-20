import { backend } from "@/api/backendClient";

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

export const base44 = {
  auth: {
    async me() {
      const user = getStoredUser();
      if (!user?.email) {
        throw createAuthError("auth_required", "auth_required");
      }

      try {
        const freshUser = await backend.me(user.email);
        setStoredUser(freshUser);
        return freshUser;
      } catch (err) {
        if (err.status === 401) {
          clearStoredUser();
          throw createAuthError("auth_required", "auth_required");
        }
        throw err;
      }
    },

    async updateMe(patch) {
      const user = getStoredUser();
      if (!user?.email) {
        throw createAuthError("auth_required", "auth_required");
      }

      if (patch?.user_type) {
        await backend.updateRole(user.email, patch.user_type);
      }

      const updatedUser = { ...user, ...patch };
      setStoredUser(updatedUser);
      return updatedUser;
    },

    async loginViaEmailPassword(email, password) {
      try {
        const user = await backend.login({ email, password });
        localStorage.setItem(TOKEN_KEY, email);
        setStoredUser(user);
        return { access_token: email };
      } catch (err) {
        const authError = createAuthError("invalid_credentials", err.message);
        throw authError;
      }
    },

    async loginWithProvider(_provider, redirectTo = "/") {
      window.location.href = redirectTo;
    },

    async register({ email, password }) {
      try {
        await backend.register({ email, password, full_name: email.split("@")[0] });
      } catch (err) {
        throw err;
      }

      localStorage.setItem(PENDING_REG_KEY, JSON.stringify({ email, password, otp: "123456" }));
      return { pending: true, email };
    },

    async resendOtp(email) {
      const pending = JSON.parse(localStorage.getItem(PENDING_REG_KEY) || "null");
      if (pending && pending.email === email) {
        pending.otp = "123456";
        localStorage.setItem(PENDING_REG_KEY, JSON.stringify(pending));
      }
      return { sent: true };
    },

    async verifyOtp({ email, otpCode }) {
      const pending = JSON.parse(localStorage.getItem(PENDING_REG_KEY) || "null");
      if (!pending || pending.email !== email || pending.otp !== otpCode) {
        throw new Error("Invalid or expired code.");
      }

      const user = await backend.login({ email, password: pending.password });
      localStorage.setItem(TOKEN_KEY, email);
      setStoredUser(user);
      localStorage.removeItem(PENDING_REG_KEY);
      return { access_token: email };
    },

    setToken(token) {
      localStorage.setItem(TOKEN_KEY, token);
      const user = getStoredUser();
      if (!user?.email && token) {
        setStoredUser({ email: token, full_name: token.split("@")[0] || token });
      }
    },

    async resetPasswordRequest(_email) {
      return { success: true };
    },

    async resetPassword({ resetToken, newPassword }) {
      if (!resetToken) {
        throw new Error("This reset link is invalid or has expired.");
      }
      return { success: true };
    },

    async logout(redirectTo = "/") {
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
  // Try Cloudinary signed upload via local backend first
  try {
    const signResp = await fetch('http://127.0.0.1:3001/api/uploads/cloudinary-sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder: 'STYLO/providers' }),
    });
    const sign = await signResp.json();
    if (!signResp.ok) throw new Error(sign.error || 'Signing failed');

    const form = new FormData();
    form.append('file', file);
    form.append('api_key', sign.api_key);
    form.append('timestamp', sign.timestamp);
    form.append('signature', sign.signature);
    if (sign.folder) form.append('folder', sign.folder);

    const uploadUrl = `https://api.cloudinary.com/v1_1/${sign.cloud_name}/auto/upload`;
    const upl = await fetch(uploadUrl, { method: 'POST', body: form });
    const uplJson = await upl.json();
    if (!upl.ok) throw new Error(uplJson.error?.message || 'Upload failed');
    return { file_url: uplJson.secure_url, raw: uplJson };
  } catch (err) {
    // Fallback to data URL for local dev if signing/upload fails
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    return { file_url: dataUrl, error: err?.message };
  }
}

export async function SendEmail(_payload) {
  return { sent: true };
}

export { readTable, writeTable };


