const STORAGE_KEY = "STYLO_announcements";

export const ANNOUNCEMENT_TYPES = {
  maintenance: "Maintenance",
  alert: "App Alert",
  update: "Update",
};

export const AUDIENCE_OPTIONS = {
  all: "Everyone",
  users: "Customers",
  providers: "Providers",
};

function readStorage() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorage(items) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("STYLO:announcements-updated"));
}

export function getStoredAnnouncements() {
  return readStorage();
}

export function saveAnnouncement(announcement) {
  const items = [...readStorage(), announcement];
  writeStorage(items);
  return announcement;
}

export function removeAnnouncement(id) {
  const items = readStorage().filter((item) => item.id !== id);
  writeStorage(items);
  return items;
}

export function getActiveAnnouncementsForUser(userType = "customer") {
  const now = Date.now();
  return readStorage()
    .filter((item) => {
      if (!item.isActive) return false;
      if (item.expiresAt && new Date(item.expiresAt).getTime() <= now) return false;
      if (item.audience === "all") return true;
      if (userType === "provider") return item.audience === "providers" || item.audience === "all";
      return item.audience === "users" || item.audience === "all";
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

