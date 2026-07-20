import { useEffect, useState } from "react";
import { ServiceProvider } from "@/api/entities";

export default function AdminProviders() {
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    ServiceProvider.list("-created_date").then(setProviders);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 rounded-[28px] border border-stone-200/70 bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-500">Providers</p>
          <h1 className="mt-1 text-2xl font-semibold text-stone-900">Provider directory</h1>
          <p className="mt-2 text-sm text-stone-600">Track the businesses behind your bookings and their current offering.</p>
        </div>
        <div className="rounded-2xl bg-stone-50 px-4 py-3">
          <p className="text-sm text-stone-500">Active providers</p>
          <p className="text-xl font-semibold text-stone-900">{providers.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-stone-200/70 bg-white shadow-sm">
        <div className="border-b border-stone-100 bg-stone-50/80 px-4 py-3">
          <p className="text-sm font-semibold text-stone-800">Business profiles</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-stone-50 text-left text-stone-500">
              <tr>
                <th className="p-3 font-medium">Business</th>
                <th className="p-3 font-medium">Specialty</th>
                <th className="p-3 font-medium">Location</th>
                <th className="p-3 font-medium">Rating</th>
                <th className="p-3 font-medium">Services</th>
              </tr>
            </thead>
            <tbody>
              {providers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-stone-400">
                    No providers yet.
                  </td>
                </tr>
              ) : (
                providers.map((p) => (
                  <tr key={p.id} className="border-t border-stone-100 bg-white/80">
                    <td className="p-3 text-stone-800 font-medium">{p.business_name}</td>
                    <td className="p-3 text-stone-600 capitalize">{p.specialty?.replace(/_/g, " ") || "—"}</td>
                    <td className="p-3 text-stone-600">{p.location || "—"}</td>
                    <td className="p-3 text-stone-600">{(p.rating || 0).toFixed(1)}</td>
                    <td className="p-3 text-stone-600">{p.services?.length || 0}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
