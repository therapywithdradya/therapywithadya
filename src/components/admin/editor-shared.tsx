"use client";

import type { ReactNode } from "react";
import { blankSession, checkSession, uniqueSlug } from "@/lib/admin/new-card";
import type {
  EditableSessionItem,
  EditableSiteContent,
} from "@/lib/site-content-types";
import { AddCardButton } from "./add-card-dialog";
import { SessionFields } from "./card-fields";

export { StringListEditor } from "./string-list-editor";

export interface SiteContentTabProps {
  content: EditableSiteContent;
  setContent: React.Dispatch<React.SetStateAction<EditableSiteContent>>;
  /** Saves the draft. Resolves to an error message, or null when it was saved. */
  onSave: (nextContent?: EditableSiteContent) => Promise<string | null>;
  isSaving: boolean;
  inputClass: string;
  textareaClass: string;
  onUploadFile?: (file: File, onSuccess: (url: string) => void) => Promise<void>;
}

export function AdminSectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
      <div className="border-b border-border pb-4">
        <h2 className="font-heading text-xl font-bold text-ink">{title}</h2>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </div>
      <div className="mt-6 space-y-5">{children}</div>
    </div>
  );
}

/** "Show on website" switch for a card. Hidden cards stay saved and can be shown again. */
export function VisibilityToggle({
  visible,
  onChange,
  itemName,
}: {
  visible: boolean;
  onChange: (visible: boolean) => void;
  itemName: string;
}) {
  return (
    <label
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-within:ring-2 focus-within:ring-primary/50 ${
        visible
          ? "border-emerald-300 bg-emerald-50 text-emerald-900"
          : "border-neutral-300 bg-neutral-100 text-neutral-700"
      }`}
    >
      <input
        type="checkbox"
        className="h-4 w-4 accent-emerald-700"
        checked={visible}
        onChange={(e) => onChange(e.target.checked)}
        aria-label={`Show ${itemName} on the website`}
      />
      {visible ? "Shown on website" : "Hidden"}
    </label>
  );
}

export function AdminSaveBar({
  isSaving,
  label = "Save draft",
}: {
  isSaving: boolean;
  label?: string;
}) {
  return (
    <div className="sticky bottom-4 z-20 flex items-center justify-between gap-4 rounded-xl border border-border bg-surface/95 px-5 py-3.5 shadow-card backdrop-blur">
      <p className="text-xs text-muted sm:text-sm">
        Saves a draft. Visitors see it only after you press <strong className="font-semibold text-ink">Publish</strong> at the top.
      </p>
      <button
        type="submit"
        disabled={isSaving}
        className="shrink-0 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary shadow-soft transition-all hover:bg-primary-hover disabled:opacity-50"
      >
        {isSaving ? "Saving changes..." : label}
      </button>
    </div>
  );
}

export function SessionOfferingsEditor({
  sessions,
  onChange,
  onAdd,
}: {
  sessions: EditableSessionItem[];
  onChange: (next: EditableSessionItem[]) => void;
  /** Saves a new card. Resolves to an error message, or null when it was saved. */
  onAdd: (session: EditableSessionItem) => Promise<string | null>;
}) {
  const updateSession = (index: number, patch: Partial<EditableSessionItem>) => {
    const current = sessions[index];
    if (!current) return;
    const next = [...sessions];
    next[index] = { ...current, ...patch };
    onChange(next);
  };

  const moveSession = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sessions.length) return;
    const next = [...sessions];
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-sm font-semibold text-ink">
            Bookable Session Offerings &amp; Fees ({sessions.length})
          </span>
          <p className="text-xs text-muted">
            Each session here powers Home, /sessions, Step 1 of /book, slot duration, and the fee clients pay. A hidden session cannot be booked.
          </p>
        </div>
        <AddCardButton
          label="+ Add Session Type"
          title="Add a session"
          blank={blankSession}
          fields={(draft, update) => <SessionFields session={draft} update={update} isNew />}
          check={checkSession}
          onAdd={(draft) =>
            onAdd({
              ...draft,
              slug: uniqueSlug(draft.name, sessions.map((s) => s.slug), "session"),
            })
          }
        />
      </div>

      <div className="space-y-5">
        {sessions.map((session, idx) => {
          const feeRupees = Math.round(session.pricePaise / 100);
          return (
            <div
              key={idx}
              className="rounded-xl border border-border bg-background p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-sm font-bold text-primary">
                    Session {idx + 1}: {session.name || session.slug}
                  </span>
                  <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink">
                    ₹{feeRupees.toLocaleString("en-IN")} · {session.durationLabel || `${session.durationMinutes} min`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <VisibilityToggle
                    visible={session.visible !== false}
                    onChange={(visible) => updateSession(idx, { visible })}
                    itemName={session.name || "this session"}
                  />
                  <button
                    type="button"
                    onClick={() => moveSession(idx, -1)}
                    disabled={idx === 0}
                    className="rounded border border-border bg-surface px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
                  >
                    ↑ Up
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSession(idx, 1)}
                    disabled={idx === sessions.length - 1}
                    className="rounded border border-border bg-surface px-2 py-1 text-xs text-muted hover:text-ink disabled:opacity-30"
                  >
                    ↓ Down
                  </button>
                  <button
                    type="button"
                    disabled={sessions.length <= 1}
                    onClick={() => onChange(sessions.filter((_, i) => i !== idx))}
                    className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs text-red-700 hover:bg-red-100 disabled:opacity-30"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <SessionFields session={session} update={(patch) => updateSession(idx, patch)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
