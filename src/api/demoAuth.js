const DEMO_USERS = [
  {
    id: "demo-customer",
    email: "customer@example.com",
    password: "customer123",
    full_name: "Customer Demo",
    user_type: "customer",
  },
  {
    id: "demo-provider",
    email: "provider@example.com",
    password: "provider123",
    full_name: "Provider Demo",
    user_type: "provider",
  },
  {
    id: "demo-admin",
    email: "admin@example.com",
    password: "admin123",
    full_name: "Admin Demo",
    user_type: "admin",
    role: "admin",
  },
];

const USER_STORAGE_KEY = "STYLO_demo_users";
const SESSION_STORAGE_KEY = "STYLO_auth_user";
const TOKEN_STORAGE_KEY = "STYLO_auth_token";

function storageAvailable() {
  return typeof window !== "undefined" && !!window.localStorage;
}

function readJson(key, fallback) {
  if (!storageAvailable()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (!storageAvailable()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function buildProfile(user) {
  return {
    id: user.id,
    email: user.email,
    full_name: user.full_name || user.email.split("@")[0],
    user_type: user.user_type || "customer",
    avatar_url: user.avatar_url || null,
    phone: user.phone || null,
    role: user.role || undefined,
  };
}

function getBuiltInUsers() {
  return DEMO_USERS.map((user) => ({ ...user }));
}

function loadUsers() {
  const storedUsers = readJson(USER_STORAGE_KEY, []);
  const users = Array.isArray(storedUsers) ? storedUsers : [];
  const merged = [...getBuiltInUsers()];

  users.forEach((user) => {
    if (!merged.some((existing) => existing.email === user.email)) {
      merged.push(user);
    }
  });

  return merged;
}

function saveUsers(users) {
  writeJson(USER_STORAGE_KEY, users);
}

export function getDemoAccounts() {
  return DEMO_USERS.map((user) => ({ email: user.email, password: user.password, label: user.full_name }));
}

export function signInDemoUser(email, password) {
  const users = loadUsers();
  const match = users.find((user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password);

  if (!match) {
    return null;
  }

  const profile = buildProfile(match);
  const token = `demo-${profile.email}-${Date.now()}`;
  const role = match.role || (match.user_type === "provider" ? "provider" : match.user_type === "admin" ? "admin" : "customer");
  const normalizedProfile = { ...profile, role, user_type: match.user_type || profile.user_type };

  if (storageAvailable()) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(normalizedProfile));
  }

  return { profile: normalizedProfile, token };
}

export function getCurrentDemoUser() {
  const profile = readJson(SESSION_STORAGE_KEY, null);
  return profile ? buildProfile(profile) : null;
}

export function registerDemoUser({ email, password, full_name, user_type = "customer" }) {
  const users = loadUsers();
  const normalizedEmail = email.toLowerCase();
  const existing = users.find((user) => user.email.toLowerCase() === normalizedEmail);

  if (existing) {
    return signInDemoUser(email, password);
  }

  const newUser = {
    id: `local-${Date.now()}`,
    email: normalizedEmail,
    password,
    full_name: full_name || normalizedEmail.split("@")[0],
    user_type,
  };

  users.push(newUser);
  saveUsers(users);
  return signInDemoUser(normalizedEmail, password);
}

export function updateCurrentDemoUser(patch) {
  const current = getCurrentDemoUser();
  if (!current) return null;

  const users = loadUsers();
  const index = users.findIndex((user) => user.email.toLowerCase() === current.email.toLowerCase());

  if (index >= 0) {
    users[index] = { ...users[index], ...patch };
    saveUsers(users);
  }

  const updatedProfile = buildProfile({ ...current, ...patch });
  if (storageAvailable()) {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedProfile));
  }
  return updatedProfile;
}

export function updateDemoPassword(email, newPassword) {
  const users = loadUsers();
  const index = users.findIndex((user) => user.email.toLowerCase() === email.toLowerCase());
  if (index < 0) return false;
  users[index] = { ...users[index], password: newPassword };
  saveUsers(users);
  return true;
}

export function signOutDemoUser() {
  if (storageAvailable()) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export const demoAuth = {
  signIn: signInDemoUser,
  getCurrentUser: getCurrentDemoUser,
  register: registerDemoUser,
  updateCurrentUser: updateCurrentDemoUser,
  updatePassword: updateDemoPassword,
  signOut: signOutDemoUser,
};
