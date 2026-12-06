import { wash } from "@/lib/section-wash";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { SafetyNotice } from "@/components/common/safety-notice";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getSiteContent } from "@/lib/site-content.server";
import type { Metadata } from "next";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Book a Session | Dr. Adya Vats Practice",
  description:
    "Schedule an individual psychotherapy or integrative modality session with Dr. Adya Vats. Live slot availability with secure Razorpay checkout.",
};


export default async function BookPage() {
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

        <BookingWizard initialSessions={content.sessions} />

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
