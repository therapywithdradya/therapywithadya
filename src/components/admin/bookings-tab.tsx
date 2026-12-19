"use client";

import { useEffect, useState } from "react";
import type { BookingItem } from "@/components/admin/admin-shared";

export function BookingsTab() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);

  useEffect(() => {
    fetch("/api/admin/bookings")
      .then((res) => res.json())
      .then((data) => {
        if (data.bookings) setBookings(data.bookings);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="mt-8 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6 md:p-8">
      <div className="border-b border-border pb-4">
        <h2 className="font-heading text-xl font-bold text-ink">
          Appointments &amp; Booking Ledger
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-muted">
          Recent sessions scheduled through the website booking wizard. All sessions automatically sync to your connected Google Calendar.
        </p>
      </div>

      {bookings.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          No bookings recorded yet. Once a client books a session, it will show up here.
        </p>
      ) : (
        <>
          {/* Mobile Card View (< md) */}
          <div className="mt-5 space-y-3.5 md:hidden">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-border bg-background/90 p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-ink text-sm block truncate">
                      {b.customer_name}
                    </span>
                    <a
                      href={`mailto:${b.customer_email}`}
                      className="text-muted text-xs block truncate hover:text-primary transition-colors"
                    >
                      {b.customer_email}
                    </a>
                    <a
                      href={`tel:${b.customer_phone}`}
                      className="text-muted text-xs block hover:text-primary transition-colors"
                    >
                      {b.customer_phone}
                    </a>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      b.booking_status === "confirmed"
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                        : b.booking_status === "pending"
                        ? "border border-amber-200 bg-amber-50 text-amber-800"
                        : "border border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    {b.booking_status}
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Session:</span>
                    <span className="font-medium text-ink text-right truncate">
                      {b.session_name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Date &amp; Time:</span>
                    <span className="font-medium text-ink text-right">
                      {new Date(b.starts_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      •{" "}
                      {new Date(b.starts_at).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Amount:</span>
                    <span className="font-bold text-primary text-sm">
                      ₹{(b.amount_paise / 100).toLocaleString("en-IN")}
                    </span>
                  </div>

                  {b.customer_note && (
                    <div className="mt-2.5 rounded-lg border border-border bg-surface p-2.5 text-[11px] text-muted">
                      <span className="font-semibold text-ink block mb-0.5">Note:</span>
                      <p className="whitespace-pre-wrap">{b.customer_note}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View (>= md) */}
          <div className="mt-6 hidden md:block overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted uppercase">
                  <th className="pb-3 font-semibold">Client</th>
                  <th className="pb-3 font-semibold">Session</th>
                  <th className="pb-3 font-semibold whitespace-nowrap">Date &amp; Time</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold whitespace-nowrap">Amount</th>
                  <th className="pb-3 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-background/40 transition-colors">
                    <td className="py-3">
                      <span className="font-semibold text-ink block">{b.customer_name}</span>
                      <span className="text-muted text-[11px] block">{b.customer_email}</span>
                      <span className="text-muted text-[11px] block">{b.customer_phone}</span>
                    </td>
                    <td className="py-3 text-ink">{b.session_name}</td>
                    <td className="py-3 whitespace-nowrap">
                      <span className="block text-ink font-medium">
                        {new Date(b.starts_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="block text-muted text-[11px]">
                        {new Date(b.starts_at).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          b.booking_status === "confirmed"
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                            : b.booking_status === "pending"
                            ? "border border-amber-200 bg-amber-50 text-amber-800"
                            : "border border-red-200 bg-red-50 text-red-700"
                        }`}
                      >
                        {b.booking_status}
                      </span>
                    </td>
                    <td className="py-3 font-medium text-ink whitespace-nowrap">
                      ₹{(b.amount_paise / 100).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 max-w-[200px] truncate text-muted">
                      {b.customer_note || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
