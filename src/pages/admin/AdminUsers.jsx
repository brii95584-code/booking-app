import { useEffect, useState } from "react";
import { readTable, TABLES } from "@/api/base44Client";

const ROLE_BADGES = {
  admin: "bg-emerald-50 text-emerald-700",
  provider: "bg-amber-50 text-amber-700",
  customer: "bg-sky-50 text-sky-700",
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    setUsers(readTable(TABLES.users));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 rounded-[28px] border border-stone-200/70 bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-500">Community</p>
          <h1 className="mt-1 text-2xl font-semibold text-stone-900">User management</h1>
          <p className="mt-2 text-sm text-stone-600">Review account roles and onboarding activity in one place.</p>
        </div>
        <div className="rounded-2xl bg-stone-50 px-4 py-3">
          <p className="text-sm text-stone-500">Registered users</p>
          <p className="text-xl font-semibold text-stone-900">{users.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-stone-200/70 bg-white shadow-sm">
        <div className="border-b border-stone-100 bg-stone-50/80 px-4 py-3">
          <p className="text-sm font-semibold text-stone-800">Latest members</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-stone-50 text-left text-stone-500">
              <tr>
                <th className="p-3 font-medium">Email</th>
                <th className="p-3 font-medium">Role</th>
                <th className="p-3 font-medium">Type</th>
                <th className="p-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-stone-400">
                    No users yet.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const role = (u.role || "customer").toLowerCase();
                  return (
                    <tr key={u.id} className="border-t border-stone-100 bg-white/80">
                      <td className="p-3 text-stone-800">{u.email}</td>
                      <td className="p-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${ROLE_BADGES[role] || "bg-stone-100 text-stone-600"}`}>
                          {role}
                        </span>
                      </td>
                      <td className="p-3 text-stone-600 capitalize">{u.user_type ? u.user_type.replace(/_/g, " ") : "Standard"}</td>
                      <td className="p-3 text-stone-500">
                        {u.created_date ? new Date(u.created_date).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
