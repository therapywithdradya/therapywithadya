"use client";

import React, { useEffect, useState } from "react";
import { ToneDisclosure, ToneSelect } from "@/components/admin/tone-select";
import {
  inputClass,
  selectClass,
  textareaClass,
  type CollectionTabProps,
  type TestimonialItem,
} from "@/components/admin/admin-shared";
import type { ToneName } from "@/lib/card-tones";

const emptyReview = {
  display_name: "",
  quote: "",
  rating: 5,
  card_tone: undefined as ToneName | undefined,
};

export function ReviewsTab({ showToast, isSaving, setIsSaving }: CollectionTabProps) {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [newReview, setNewReview] = useState(emptyReview);

  useEffect(() => {
    fetch("/api/admin/testimonials")
      .then((res) => res.json())
      .then((data) => {
        if (data.testimonials) setTestimonials(data.testimonials);
      })
      .catch(() => {});
  }, []);

// Add Review
const handleAddReview = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!newReview.display_name || !newReview.quote) {
    showToast("error", "Please provide client name and review quote.");
    return;
  }
  setIsSaving(true);
  try {
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newReview),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to add review");
    setTestimonials((prev) => [data.testimonial, ...prev]);
    setNewReview(emptyReview);
    showToast("success", "Client review added successfully!");
  } catch (err) {
    showToast("error", err instanceof Error ? err.message : "Error adding review");
  } finally {
    setIsSaving(false);
  }
};

// Toggle Review Approval
const handleToggleReviewApproval = async (item: TestimonialItem) => {
  try {
    const res = await fetch(`/api/admin/testimonials/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_approved: !item.is_approved }),
    });
    if (res.ok) {
      setTestimonials((prev) =>
        prev.map((t) => (t.id === item.id ? { ...t, is_approved: !t.is_approved } : t)),
      );
      showToast("success", item.is_approved ? "Review hidden from site" : "Review approved!");
    }
  } catch {
    showToast("error", "Failed to update review.");
  }
};

  // Card colour for an existing review (null = automatic rotation)
  const handleSetCardTone = async (_kind: "testimonials", id: string, tone: ToneName | undefined) => {
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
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
      setTestimonials((list) =>
        list.map((row) => (row.id === id ? { ...row, card_tone: tone ?? null } : row)),
      );
      showToast("success", "Card colour saved.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save card colour.");
    }
  };

const handleDeleteReview = async (id: string) => {
  if (!confirm("Delete this review permanently?")) return;
  try {
    const res = await fetch(`/api/admin/testimonials/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTestimonials((prev) => prev.filter((item) => item.id !== id));
      showToast("success", "Review deleted.");
    }
  } catch {
    showToast("error", "Failed to delete review.");
  }
};

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <h2 className="font-heading text-xl font-bold text-ink">Add Client Testimonial</h2>
        <p className="mt-1 text-sm text-muted">
          Add feedback received from counseling sessions or workshops. Client anonymity can be preserved using initials (e.g. &ldquo;P. S., Delhi&rdquo;).
        </p>

        <form onSubmit={handleAddReview} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-ink">Client Display Name</label>
              <input
                type="text"
                required
                value={newReview.display_name}
                onChange={(e) =>
                  setNewReview({ ...newReview, display_name: e.target.value })
                }
                placeholder="e.g. Ananya S., 26 or Client Reflection"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink">Star Rating</label>
              <select
                value={newReview.rating}
                onChange={(e) =>
                  setNewReview({ ...newReview, rating: Number(e.target.value) })
                }
                className={selectClass}
              >
                <option value="5" className="bg-background text-ink">⭐⭐⭐⭐⭐ (5 Stars)</option>
                <option value="4" className="bg-background text-ink">⭐⭐⭐⭐ (4 Stars)</option>
                <option value="3" className="bg-background text-ink">⭐⭐⭐ (3 Stars)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-ink">Review Quote</label>
              <textarea
                rows={3}
                required
                value={newReview.quote}
                onChange={(e) => setNewReview({ ...newReview, quote: e.target.value })}
                placeholder="Dr. Adya created such a welcoming and grounded space..."
                className={textareaClass}
              />
            </div>
            <div className="sm:col-span-2">
              <ToneSelect
                value={newReview.card_tone}
                onChange={(card_tone) => setNewReview((prev) => ({ ...prev, card_tone }))}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-on-primary shadow-soft hover:bg-primary-hover disabled:opacity-50 transition-all"
            >
              + Publish Review
            </button>
          </div>
        </form>
      </div>

      {/* Reviews List */}
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
        <h3 className="font-heading text-lg font-bold text-ink">
          Testimonials & Client Reflections ({testimonials.length})
        </h3>

        {testimonials.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No custom reviews added yet. Dummy reviews are shown on the homepage until you add your own.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-border">
            {testimonials.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink text-sm">
                      {item.display_name}
                    </span>
                    <span className="text-primary text-xs">
                      {"★".repeat(item.rating || 5)}
                    </span>
                    {!item.is_approved && (
                      <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs italic text-muted">&ldquo;{item.quote}&rdquo;</p>
                  <ToneDisclosure
                    value={item.card_tone}
                    onChange={(tone) => handleSetCardTone("testimonials", item.id, tone)}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleReviewApproval(item)}
                    className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    {item.is_approved ? "Hide from Site" : "Approve & Show"}
                  </button>
                  <button
                    onClick={() => handleDeleteReview(item.id)}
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
    </div>
  );
}
