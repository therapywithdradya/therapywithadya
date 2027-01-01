"use client";

import { AlertCircle, ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuthFetch } from "@/lib/use-auth-fetch";

/**
 * The intake Google Form, shown inside the booking flow. The site cannot see whether
 * the form was sent, so the client confirms it with the button.
 */
export function IntakeStep({
  bookHref,
  embedUrl,
  formUrl,
}: {
  /** Where to continue, with the chosen session kept. */
  bookHref: string;
  embedUrl: string;
  formUrl: string;
}) {
  const router = useRouter();
  const authFetch = useAuthFetch();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleContinue() {
    setSaving(true);
    setError(null);
    try {
      const res = await authFetch("/api/intake/complete", { method: "POST" });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(data.message || "We couldn't save this step. Please try again.");
      }
      router.push(bookHref);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "We couldn't save this step. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className="mt-8">
      <iframe
        src={embedUrl}
        title="Client consent form"
        className="block h-[75svh] min-h-[32rem] w-full rounded-card border border-border bg-white"
      >
        Loading the form…
      </iframe>

      <p className="mt-3 text-sm text-muted">
        Form not showing?{" "}
        <a
          href={formUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-ink underline underline-offset-4 hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Open form in a new tab
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </p>

      <div className="mt-8 rounded-card border border-border bg-surface p-5 sm:p-6">
        <p className="font-medium text-ink">Please submit the form above before continuing.</p>
        <p className="mt-1 text-sm text-muted">
          You only need to do this once. Next, you&apos;ll choose your session and time.
        </p>

        {error ? (
          <p
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-error/30 bg-error/10 p-3 text-sm text-error"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <Button
          type="button"
          className="mt-5 w-full sm:w-auto"
          loading={saving}
          disabled={saving}
          onClick={handleContinue}
        >
          I&apos;ve submitted the form, continue
        </Button>
      </div>
    </div>
  );
}
