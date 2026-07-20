import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Booking } from "@/api/entities";

const STATUS_PILL = {
  confirmed: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  completed: "bg-stone-100 text-stone-500",
  cancelled: "bg-red-50 text-red-600",
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    Booking.list("-date").then(setBookings);
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-3 rounded-[28px] border border-stone-200/70 bg-white p-6 shadow-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-500">Bookings</p>
          <h1 className="mt-1 text-2xl font-semibold text-stone-900">Booking overview</h1>
          <p className="mt-2 text-sm text-stone-600">Track every reservation and keep operations moving smoothly.</p>
        </div>
        <div className="rounded-2xl bg-stone-50 px-4 py-3">
          <p className="text-sm text-stone-500">Upcoming requests</p>
          <p className="text-xl font-semibold text-stone-900">{bookings.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[24px] border border-stone-200/70 bg-white shadow-sm">
        <div className="border-b border-stone-100 bg-stone-50/80 px-4 py-3">
          <p className="text-sm font-semibold text-stone-800">Latest bookings</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-stone-50 text-left text-stone-500">
              <tr>
                <th className="p-3 font-medium">Customer</th>
                <th className="p-3 font-medium">Provider</th>
                <th className="p-3 font-medium">Service</th>
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-stone-400">
                    No bookings yet.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="border-t border-stone-100 bg-white/80">
                    <td className="p-3 text-stone-800">{b.customer_name}</td>
                    <td className="p-3 text-stone-600">{b.provider_name}</td>
                    <td className="p-3 text-stone-600">{b.service_name}</td>
                    <td className="p-3 text-stone-500">{b.date ? format(new Date(b.date), "MMM d, yyyy") : "—"}</td>
                    <td className="p-3">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_PILL[b.status] || "bg-stone-100 text-stone-600"}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3 text-stone-800 font-medium">£{b.price}</td>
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
