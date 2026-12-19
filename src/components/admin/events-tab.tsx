"use client";

import React, { useEffect, useRef, useState } from "react";
import { ToneDisclosure, ToneSelect } from "@/components/admin/tone-select";
import {
  inputClass,
  selectClass,
  textareaClass,
  type CollectionTabProps,
  type EventItem,
} from "@/components/admin/admin-shared";
import type { ToneName } from "@/lib/card-tones";
import { HowTo } from "@/components/admin/how-to";

const emptyEvent = {
  title: "",
  kind: "workshop" as "workshop" | "event",
  starts_at: "",
  ends_at: "",
  location: "Online (Google Meet)",
  description: "",
  image_path: "",
  card_tone: undefined as ToneName | undefined,
};

export function EventsTab({ showToast, handleFileUpload, isSaving, setIsSaving }: CollectionTabProps) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [newEvent, setNewEvent] = useState(emptyEvent);
  const [currentTimestamp] = useState(() => Date.now());
  const eventPicInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/admin/events")
      .then((res) => res.json())
      .then((data) => {
        if (data.events) setEvents(data.events);
      })
      .catch(() => {});
  }, []);

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.starts_at) {
      showToast("error", "Please provide a title and start date/time.");
      return;
    }
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEvent),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create event");
      setEvents((prev) => [data.event, ...prev]);
      setNewEvent(emptyEvent);
      showToast("success", "New event published successfully!");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Error adding event");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      const res = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
      if (res.ok) {
        setEvents((prev) => prev.filter((item) => item.id !== id));
        showToast("success", "Event deleted.");
      }
    } catch {
      showToast("error", "Failed to delete event.");
    }
  };

  // Card colour for an existing event (null = automatic rotation)
  const handleSetCardTone = async (_kind: "events", id: string, tone: ToneName | undefined) => {
    try {
      const res = await fetch(`/api/admin/events/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ card_tone: tone ?? null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = String(data.error || "");
        throw new Error(
          message.includes("card_tone")
            ? "Card colours need a one-time database update (supabase/migrations/0006_card_tone.sql)."
            : message || "Failed to save card colour.",
        );
      }
      setEvents((list) => list.map((row) => (row.id === id ? { ...row, card_tone: tone ?? null } : row)));
      showToast("success", "Card colour saved.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save card colour.");
    }
  };

  const upcomingEvents = events.filter((e) => Date.parse(e.ends_at ?? e.starts_at) >= currentTimestamp);
  const pastEvents = events.filter((e) => Date.parse(e.ends_at ?? e.starts_at) < currentTimestamp);

  return (
    <div className="space-y-8">
      <HowTo
        title="How to add a workshop or event"
        steps={[
          <>Choose <strong>Workshop</strong> or <strong>Event</strong>, then type the title.</>,
          <>Pick the start date and time (and the end, if it runs over several hours or days).</>,
          <>Add where it happens, e.g. &ldquo;Online (Zoom)&rdquo; or the venue.</>,
          <>Upload a banner photo (optional) and write a short description.</>,
          <>Press <strong>+ Publish Event</strong>. It appears on the Events page straight away, and moves to &ldquo;Past&rdquo; by itself once the date has gone.</>,
        ]}
      />
      {/* Create Event Card */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <h2 className="font-heading text-xl font-bold text-ink">Add New Event or Workshop</h2>
        <p className="mt-1 text-sm text-muted">
          Published events will appear on the public /events page. Once an event date passes,
          it will automatically transition into the &ldquo;Past Events&rdquo; section without manual intervention.
        </p>

        <form onSubmit={handleAddEvent} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink">Title</label>
              <input
                type="text"
                required
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                placeholder="e.g. Navigating Burnout Workshop"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Event Kind</label>
              <select
                value={newEvent.kind}
                onChange={(e) =>
                  setNewEvent({ ...newEvent, kind: e.target.value as "workshop" | "event" })
                }
                className={selectClass}
              >
                <option value="workshop" className="bg-background text-ink">Workshop</option>
                <option value="event" className="bg-background text-ink">Event / Talk</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Start Date & Time</label>
              <input
                type="datetime-local"
                required
                value={newEvent.starts_at}
                onChange={(e) => setNewEvent({ ...newEvent, starts_at: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">
                End Date & Time (Optional)
              </label>
              <input
                type="datetime-local"
                value={newEvent.ends_at}
                onChange={(e) => setNewEvent({ ...newEvent, ends_at: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Location / Platform</label>
              <input
                type="text"
                value={newEvent.location}
                onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                placeholder="Online (Google Meet) or In-Person Venue"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Event Banner Image</label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="text"
                  value={newEvent.image_path}
                  onChange={(e) => setNewEvent({ ...newEvent, image_path: e.target.value })}
                  placeholder="Image URL or upload"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-ink placeholder:text-muted/60 shadow-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/40"
                />
                <input
                  type="file"
                  accept="image/*"
                  ref={eventPicInputRef}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileUpload(file, (url) => {
                        setNewEvent((prev) => ({ ...prev, image_path: url }));
                      });
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => eventPicInputRef.current?.click()}
                  className="whitespace-nowrap rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-primary/50 hover:text-primary transition-colors"
                >
                  Upload
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ink">Description</label>
              <textarea
                rows={3}
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                placeholder="Details about who this workshop is for, key learnings, and registration info."
                className={textareaClass}
              />
            </div>
            <div className="sm:col-span-2">
              <ToneSelect
                value={newEvent.card_tone}
                onChange={(card_tone) => setNewEvent((prev) => ({ ...prev, card_tone }))}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-on-primary shadow-soft hover:bg-primary-hover disabled:opacity-50 transition-all"
            >
              + Publish Event
            </button>
          </div>
        </form>
      </div>

      {/* Upcoming Events List */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="font-heading text-lg font-bold text-ink">
            Upcoming Events ({upcomingEvents.length})
          </h3>
          <span className="text-xs text-muted">Currently active on the website</span>
        </div>

        {upcomingEvents.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            No upcoming events right now. Create one above to show it to clients.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-border">
            {upcomingEvents.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  {item.image_path ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_path}
                      alt=""
                      className="h-14 w-20 rounded-md object-cover border border-border"
                    />
                  ) : (
                    <div className="flex h-14 w-20 items-center justify-center rounded-md border border-border bg-background text-xs text-muted">
                      No photo
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary capitalize">
                        {item.kind}
                      </span>
                      <h4 className="font-semibold text-ink text-sm sm:text-base">
                        {item.title}
                      </h4>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      📅 {new Date(item.starts_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })} • 📍 {item.location || "Online"}
                    </p>
                    <ToneDisclosure
                      value={item.card_tone}
                      onChange={(tone) => handleSetCardTone("events", item.id, tone)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDeleteEvent(item.id)}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Events List */}
      {pastEvents.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-heading text-lg font-bold text-ink">
              Past Events ({pastEvents.length})
            </h3>
            <span className="text-xs text-muted">
              Automatically moved here because their date passed
            </span>
          </div>

          <div className="mt-4 divide-y divide-border">
            {pastEvents.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between opacity-80"
              >
                <div>
                  <h4 className="font-medium text-ink text-sm">{item.title}</h4>
                  <p className="text-xs text-muted">
                    Finished on {new Date(item.starts_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <ToneDisclosure
                    value={item.card_tone}
                    onChange={(tone) => handleSetCardTone("events", item.id, tone)}
                  />
                </div>
                <button
                  onClick={() => handleDeleteEvent(item.id)}
                  className="self-start sm:self-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
