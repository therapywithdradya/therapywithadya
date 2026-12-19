"use client";

import { Plus, Trash2 } from "lucide-react";
import type { BlockedDateRange, ScheduleSettings, TimeWindowSetting } from "@/lib/site-content-types";
import { AdminSaveBar, AdminSectionCard, type SiteContentTabProps } from "./editor-shared";

type DayKey = keyof ScheduleSettings["weeklyHours"];
const DAYS: { key: DayKey; label: string }[] = [
  { key: "1", label: "Monday" },
  { key: "2", label: "Tuesday" },
  { key: "3", label: "Wednesday" },
  { key: "4", label: "Thursday" },
  { key: "5", label: "Friday" },
  { key: "6", label: "Saturday" },
  { key: "7", label: "Sunday" },
];

const smallButton =
  "inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-semibold text-ink hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function windowProblem(w: TimeWindowSetting): string | null {
  if (!w.start || !w.end) return "Pick both times.";
  if (w.start >= w.end) return "The end time must be after the start time.";
  return null;
}

export function ScheduleTab({ content, setContent, onSave, isSaving, inputClass }: SiteContentTabProps) {
  const schedule = content.schedule;
  const setSchedule = (patch: Partial<ScheduleSettings>) =>
    setContent((prev) => ({ ...prev, schedule: { ...prev.schedule, ...patch } }));
  const setDay = (day: DayKey, windows: TimeWindowSetting[]) =>
    setSchedule({ weeklyHours: { ...schedule.weeklyHours, [day]: windows } });
  const setBlocked = (blockedDates: BlockedDateRange[]) => setSchedule({ blockedDates });

  const hasProblem =
    DAYS.some((d) => schedule.weeklyHours[d.key].some((w) => windowProblem(w))) ||
    schedule.blockedDates.some((b) => !b.from || (b.to && b.to < b.from));
  const allClosed = DAYS.every((d) => schedule.weeklyHours[d.key].length === 0);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (hasProblem) return;
        await onSave();
      }}
      className="space-y-8"
    >
      <AdminSectionCard
        title="Weekly booking hours"
        description="Clients can only pick times inside these hours (India time). Anything already in your Google Calendar is still blocked automatically. Add a second time on a day for a break, e.g. 10:00–13:00 and 14:00–18:00."
      >
        <div className="divide-y divide-border rounded-xl border border-border bg-background">
          {DAYS.map((day) => {
            const windows = schedule.weeklyHours[day.key];
            const open = windows.length > 0;
            return (
              <fieldset key={day.key} className="grid gap-3 px-4 py-3 sm:grid-cols-[9rem_1fr] sm:items-start">
                <legend className="sr-only">{day.label}</legend>
                <label className="flex min-h-10 items-center gap-2 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-emerald-700"
                    checked={open}
                    onChange={(e) =>
                      setDay(day.key, e.target.checked ? [{ start: "10:00", end: "18:00" }] : [])
                    }
                  />
                  {day.label}
                </label>
                {open ? (
                  <div className="space-y-2">
                    {windows.map((w, i) => {
                      const problem = windowProblem(w);
                      const id = `hours-${day.key}-${i}`;
                      return (
                        <div key={i}>
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="sr-only" htmlFor={`${id}-start`}>
                              {day.label} start time {i + 1}
                            </label>
                            <input
                              id={`${id}-start`}
                              type="time"
                              step={1800}
                              value={w.start}
                              onChange={(e) =>
                                setDay(day.key, windows.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))
                              }
                              className={`${inputClass} mt-0! w-32!`}
                              aria-invalid={problem ? true : undefined}
                              aria-describedby={problem ? `${id}-error` : undefined}
                            />
                            <span className="text-sm text-muted" aria-hidden="true">
                              to
                            </span>
                            <label className="sr-only" htmlFor={`${id}-end`}>
                              {day.label} end time {i + 1}
                            </label>
                            <input
                              id={`${id}-end`}
                              type="time"
                              step={1800}
                              value={w.end}
                              onChange={(e) =>
                                setDay(day.key, windows.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))
                              }
                              className={`${inputClass} mt-0! w-32!`}
                              aria-invalid={problem ? true : undefined}
                              aria-describedby={problem ? `${id}-error` : undefined}
                            />
                            {windows.length > 1 ? (
                              <button
                                type="button"
                                className={smallButton}
                                onClick={() => setDay(day.key, windows.filter((_, j) => j !== i))}
                                aria-label={`Remove ${day.label} time ${i + 1}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            ) : null}
                          </div>
                          {problem ? (
                            <p id={`${id}-error`} className="mt-1 text-xs font-medium text-red-700">
                              {problem}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                    {windows.length < 3 ? (
                      <button
                        type="button"
                        className={smallButton}
                        onClick={() => setDay(day.key, [...windows, { start: "14:00", end: "18:00" }])}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add another time
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <p className="flex min-h-10 items-center text-sm text-muted">Closed</p>
                )}
              </fieldset>
            );
          })}
        </div>
        {allClosed ? (
          <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Every day is closed, so nobody can book. Turn on at least one day.
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-ink" htmlFor="min-notice">
              Minimum notice (hours)
            </label>
            <input
              id="min-notice"
              type="number"
              min={0}
              max={336}
              value={schedule.minNoticeHours}
              onChange={(e) => setSchedule({ minNoticeHours: Number(e.target.value) })}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted">
              How soon a client can book. 12 means a session must start at least 12 hours from now.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink" htmlFor="max-advance">
              Book up to (days ahead)
            </label>
            <input
              id="max-advance"
              type="number"
              min={1}
              max={365}
              value={schedule.maxAdvanceDays}
              onChange={(e) => setSchedule({ maxAdvanceDays: Number(e.target.value) })}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted">How far into the future clients can book.</p>
          </div>
        </div>
      </AdminSectionCard>

      <AdminSectionCard
        title="Days off"
        description="Holidays, travel or any day you don't want bookings. Clients won't see these days. Bookings already made are not cancelled."
      >
        {schedule.blockedDates.length === 0 ? (
          <p className="text-sm text-muted">No days off added.</p>
        ) : (
          <ul className="space-y-3">
            {schedule.blockedDates.map((b, i) => {
              const bad = !b.from || (b.to !== "" && b.to < b.from);
              return (
                <li key={i} className="rounded-xl border border-border bg-background p-4">
                  <div className="grid gap-3 sm:grid-cols-[auto_auto_1fr_auto] sm:items-end">
                    <div>
                      <label className="block text-xs font-medium text-muted" htmlFor={`off-from-${i}`}>
                        From
                      </label>
                      <input
                        id={`off-from-${i}`}
                        type="date"
                        value={b.from}
                        onChange={(e) =>
                          setBlocked(schedule.blockedDates.map((x, j) => (j === i ? { ...x, from: e.target.value } : x)))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted" htmlFor={`off-to-${i}`}>
                        To (same day if one day)
                      </label>
                      <input
                        id={`off-to-${i}`}
                        type="date"
                        value={b.to}
                        min={b.from || undefined}
                        onChange={(e) =>
                          setBlocked(schedule.blockedDates.map((x, j) => (j === i ? { ...x, to: e.target.value } : x)))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted" htmlFor={`off-note-${i}`}>
                        Note for yourself (not shown to clients)
                      </label>
                      <input
                        id={`off-note-${i}`}
                        type="text"
                        value={b.note}
                        placeholder="e.g., Diwali, conference"
                        onChange={(e) =>
                          setBlocked(schedule.blockedDates.map((x, j) => (j === i ? { ...x, note: e.target.value } : x)))
                        }
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="button"
                      className={`${smallButton} border-red-200 text-red-800 hover:bg-red-50`}
                      onClick={() => setBlocked(schedule.blockedDates.filter((_, j) => j !== i))}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                    </button>
                  </div>
                  {bad ? (
                    <p className="mt-2 text-xs font-medium text-red-700">
                      Pick a start date, and an end date on or after it.
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        <button
          type="button"
          className={smallButton}
          onClick={() => setBlocked([...schedule.blockedDates, { from: "", to: "", note: "" }])}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add days off
        </button>
      </AdminSectionCard>

      {hasProblem ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          Fix the times or dates marked in red before saving.
        </p>
      ) : null}
      <AdminSaveBar isSaving={isSaving} />
    </form>
  );
}
