import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getIntakeFormConfig, needsIntake } from "@/lib/intake";
import { wash } from "@/lib/section-wash";
import { BookingClosedNotice } from "@/components/booking/booking-closed-notice";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { SafetyNotice } from "@/components/common/safety-notice";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { isOnlineBookingOpen } from "@/lib/env.server";
import { getOrCreateProfile } from "@/lib/profile";
import { getPublishedSiteContent, getSiteContent } from "@/lib/site-content.server";
import { sessionParam, withSession } from "@/lib/booking/book-links";
import { bookingDayLists } from "@/lib/booking/schedule";
import type { Metadata } from "next";
import { isVisible } from "@/lib/site-content-types";

export function generateMetadata(): Metadata {
  return {
    title: "Book a Session | Dr. Adya Vats Practice",
    description: isOnlineBookingOpen()
      ? "Schedule an individual psychotherapy or integrative modality session with Dr. Adya Vats. Live slot availability with secure Razorpay checkout."
      : "Email Dr. Adya Vats to book a therapy session. Online booking opens soon.",
  };
}


export default async function BookPage({ searchParams }: PageProps<"/book">) {
  // Read the switch on every request instead of fixing it at build time
  await connection();
  // Before the login check: nobody should have to sign up just to read the notice
  if (!isOnlineBookingOpen()) {
    return <BookingClosedPage />;
  }

  const chosenSession = sessionParam((await searchParams).session);
  // Sends logged-out visitors to log in, then back here
  const { userId } = await auth.protect();
  const profile = await getOrCreateProfile(userId);
  // New clients fill in the intake form once, before choosing a time
  if (needsIntake(profile, getIntakeFormConfig())) {
    redirect(withSession("/book/intake", chosenSession));
  }
  const { name, email, phone } = profile;

  const content = await getSiteContent();
  const copy = content.sessionsPage;

  return (
    <div className={`min-h-screen py-12 md:py-20 ${wash("sage")}`}>
      <Container>
        <SectionHeading
          eyebrow={copy.bookPageEyebrow}
          title={copy.bookPageTitle}
          intro={copy.bookPageIntro}
          className="mx-auto mb-10 text-center md:mb-12"
        />

        <BookingWizard
          initialSessions={content.sessions.filter(isVisible)}
          initialSlug={chosenSession}
          initialContact={{ name, email, phone: phone ?? "" }}
          {...bookingDayLists((await getPublishedSiteContent()).schedule)}
        />

        <div className="mx-auto mt-16 max-w-4xl">
          <SafetyNotice
            heading={content.legalAndSafety.safetyHeading}
            text={content.legalAndSafety.safetyText}
            resources={content.legalAndSafety.safetyResources}
          />
        </div>
      </Container>
    </div>
  );
}

async function BookingClosedPage() {
  const content = await getSiteContent();

  return (
    <div className={`min-h-[70vh] py-12 md:py-20 ${wash("sage")}`}>
      <Container>
        <div className="mx-auto max-w-3xl space-y-8">
          <BookingClosedNotice email={content.contact.email} />
          <SafetyNotice
            heading={content.legalAndSafety.safetyHeading}
            text={content.legalAndSafety.safetyText}
            resources={content.legalAndSafety.safetyResources}
          />
        </div>
      </Container>
    </div>
  );
}
