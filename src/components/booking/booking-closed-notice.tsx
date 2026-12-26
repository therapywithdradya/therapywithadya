import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { filled, site } from "@/content/site";

/** Shown on /book instead of the booking steps while ONLINE_BOOKING_OPEN is not "true". */
export function BookingClosedNotice({ email }: { email: string }) {
  const address = filled(email) ? email.trim() : site.email;

  return (
    <Card className="p-6 sm:p-10">
      <h1 className="font-heading text-heading text-ink">Online booking opens soon</h1>
      <p className="mt-4 max-w-prose leading-relaxed text-neutral-700">
        Until then, email Dr. Adya to book. Include the session you&apos;d like and a few days and
        times that suit you. Please leave out health details; you can talk about those in your
        session.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={`mailto:${address}?subject=${encodeURIComponent("Session booking request")}`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-primary px-5 font-semibold text-on-primary shadow-soft transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <Mail className="size-4 shrink-0" aria-hidden="true" />
          Email Dr. Adya
        </a>
        <Button href="/sessions" variant="secondary">
          See sessions and fees
        </Button>
      </div>
      <p className="mt-4 text-sm text-neutral-700 [overflow-wrap:anywhere]">{address}</p>
    </Card>
  );
}
