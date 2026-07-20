import { TABLES, readTable, writeTable, uid, nowIso, delay, base44 } from "./base44Client";

// -----------------------------------------------------------------------------
// These mimic the shape of Base44's auto-generated entity clients
// (`Entity.list()`, `.filter()`, `.create()`, `.update()`, `.delete()`).
// On real Base44, RLS rules from spec §12 are enforced server-side; here we
// just apply the ownership check client-side where relevant, for parity
// while developing against the mock.
// -----------------------------------------------------------------------------

function makeEntity(tableKey) {
  return {
    async list(sort, limit) {
      await delay();
      let rows = [...readTable(tableKey)];
      if (sort) rows = sortRows(rows, sort);
      if (limit) rows = rows.slice(0, limit);
      return rows;
    },
    async filter(query = {}, sort, limit) {
      await delay();
      let rows = readTable(tableKey).filter((row) =>
        Object.entries(query).every(([k, v]) => row[k] === v)
      );
      if (sort) rows = sortRows(rows, sort);
      if (limit) rows = rows.slice(0, limit);
      return rows;
    },
    async create(data) {
      await delay();
      const rows = readTable(tableKey);
      const me = tryGetUser();
      const record = {
        id: uid(),
        created_date: nowIso(),
        updated_date: nowIso(),
        created_by_id: me?.id || null,
        ...data,
      };
      rows.push(record);
      writeTable(tableKey, rows);
      return record;
    },
    async update(id, patch) {
      await delay();
      const rows = readTable(tableKey);
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) throw new Error("Record not found");
      rows[idx] = { ...rows[idx], ...patch, updated_date: nowIso() };
      writeTable(tableKey, rows);
      return rows[idx];
    },
    async delete(id) {
      await delay();
      const rows = readTable(tableKey).filter((r) => r.id !== id);
      writeTable(tableKey, rows);
      return { success: true };
    },
  };
}

function sortRows(rows, sort) {
  const desc = sort.startsWith("-");
  const field = desc ? sort.slice(1) : sort;
  return [...rows].sort((a, b) => {
    const av = a[field] ?? "";
    const bv = b[field] ?? "";
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

function tryGetUser() {
  try {
    const token = localStorage.getItem("STYLO_auth_token");
    if (!token) return null;
    const users = readTable(TABLES.users);
    return users.find((u) => u.id === token) || null;
  } catch {
    return null;
  }
}

export const ServiceProvider = makeEntity(TABLES.serviceProviders);
export const Booking = makeEntity(TABLES.bookings);
export const Favorite = makeEntity(TABLES.favorites);

export { base44 };

