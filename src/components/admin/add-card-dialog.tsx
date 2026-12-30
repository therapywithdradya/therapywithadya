"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import { createPortal } from "react-dom";

type AddCardProps<T> = {
  /** Popup heading, e.g. "Add a session". */
  title: string;
  blank: () => T;
  fields: (draft: T, update: (patch: Partial<T>) => void) => ReactNode;
  /** Returns what to fix, or null when the card can be saved. */
  check: (draft: T) => string | null;
  /** Saves the card. Resolves to an error message, or null when it was saved. */
  onAdd: (draft: T) => Promise<string | null>;
};

/**
 * "+ Add …" button that opens a popup with an empty card.
 * The card joins the list only when Save succeeds; Discard, Escape and
 * a failed save leave the list as it was.
 */
export function AddCardButton<T extends object>({ label, ...dialog }: AddCardProps<T> & { label: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="min-h-9 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {label}
      </button>
      {/* In a portal because the editor tabs are forms, and forms cannot be nested. */}
      {open ? createPortal(<AddCardDialog {...dialog} onClosed={() => setOpen(false)} />, document.body) : null}
    </>
  );
}

function AddCardDialog<T extends object>({
  title,
  blank,
  fields,
  check,
  onAdd,
  onClosed,
}: AddCardProps<T> & { onClosed: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [draft, setDraft] = useState<T>(blank);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // close() returns focus to the "+ Add" button, then onClose unmounts the popup.
  const close = () => dialogRef.current?.close();

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    // React events pass through portals, so this would also submit the tab's form.
    e.stopPropagation();
    if (saving) return;

    const problem = check(draft);
    setError(problem);
    if (problem) return;

    setSaving(true);
    const failure = await onAdd(draft);
    setSaving(false);
    if (failure) {
      setError(failure);
    } else {
      close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClosed}
      onCancel={(e) => {
        if (saving) e.preventDefault();
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface p-0 text-ink shadow-card backdrop:bg-neutral-950/60 open:flex"
    >
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="border-b border-border px-5 py-4 sm:px-6">
          <h2 id={titleId} className="font-heading text-xl font-bold text-ink">
            {title}
          </h2>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
          {fields(draft, (patch) => {
            setDraft((current) => ({ ...current, ...patch }));
            setError(null);
          })}
        </div>

        <div className="border-t border-border px-5 py-4 sm:px-6">
          <p role="alert" className="mb-3 text-sm font-medium text-error empty:hidden">
            {error}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-neutral-700">Visitors see it after you press Publish.</p>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={close}
                disabled={saving}
                className="min-h-11 rounded-lg border border-border bg-background px-5 text-sm font-semibold text-ink hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="submit"
                aria-disabled={saving}
                className="min-h-11 rounded-lg bg-primary px-6 text-sm font-semibold text-on-primary hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </dialog>
  );
}
