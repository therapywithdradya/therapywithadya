import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { IntakeStep } from "@/components/booking/intake-step";
import { Container } from "@/components/ui/container";
import { sessionParam, withSession } from "@/lib/booking/book-links";
import { buildIntakeFormUrl, getIntakeFormConfig, needsIntake } from "@/lib/intake";
import { getOrCreateProfile } from "@/lib/profile";
import { wash } from "@/lib/section-wash";

export const metadata: Metadata = {
  title: "Client consent form",
  robots: { index: false, follow: false },
};

export default async function IntakePage({ searchParams }: PageProps<"/book/intake">) {
  const bookHref = withSession("/book", sessionParam((await searchParams).session));
  // Sends logged-out visitors to log in, then back here
  const { userId } = await auth.protect();
  const profile = await getOrCreateProfile(userId);

  const config = getIntakeFormConfig();
  // Returning clients, or no form set up: go straight to choosing a time
  if (!config || !needsIntake(profile, config)) {
    redirect(bookHref);
  }

  const contact = { name: profile.name, email: profile.email };

  return (
    <div className={`min-h-[70vh] py-12 md:py-20 ${wash("sage")}`}>
      <Container>
        <div className="mx-auto max-w-3xl">
          <h1 className="font-heading text-heading text-ink">Before your first session</h1>
          <div className="mt-3 max-w-prose space-y-2 text-muted">
            <p>
              Please read and fill in Dr. Adya&apos;s client consent form. Your name and email are
              already filled in.
            </p>
            <p>
              Your answers go straight to Dr. Adya through Google Forms. This website does not see
              or keep them.
            </p>
          </div>

          <IntakeStep
            bookHref={bookHref}
            embedUrl={buildIntakeFormUrl(config, contact, { embedded: true })}
            formUrl={buildIntakeFormUrl(config, contact, { embedded: false })}
          />
        </div>
      </Container>
    </div>
  );
}
