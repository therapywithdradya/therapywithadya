import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { SafetyNotice } from "@/components/common/safety-notice";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { filled, site } from "@/content/site";
import { getSiteContent } from "@/lib/site-content.server";
import { marketingMetadata } from "@/lib/page-metadata";
import { cardTones } from "@/lib/card-tones";
import { wash } from "@/lib/section-wash";

const detailsTone = cardTones.lilac;
const appointmentsTone = cardTones.parrot;

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return marketingMetadata({
    title: c.pagesCopy.contact.title || site.pages.contact.title,
    description: c.pagesCopy.contact.description || site.pages.contact.description,
    path: "/contact",
    imageUrl: c.seo.shareImageUrl,
  });
}


function parsePhoneForHref(phoneStr: string): string | null {
  const trimmed = phoneStr.trim();
  if (trimmed.startsWith("+")) {
    const digits = trimmed.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15 ? `+${digits}` : null;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return null;
}

const contactLinkClass =
  "inline-flex min-h-11 max-w-full items-center gap-3 rounded-sm text-neutral-800 underline-offset-4 [overflow-wrap:anywhere] hover:text-pink-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600";

export default async function ContactPage() {
  const content = await getSiteContent();
  const copy = content.pagesCopy.contact;
  const email = filled(content.contact.email) ? content.contact.email.trim() : undefined;
  const phone = filled(content.contact.phone) ? content.contact.phone.trim() : undefined;
  const phoneHref = phone ? parsePhoneForHref(phone) : null;
  const whatsapp = filled(content.contact.whatsapp) ? content.contact.whatsapp.trim() : undefined;
  const waDigits = whatsapp ? whatsapp.replace(/\D/g, "") : "";
  const location = filled(content.contact.location) ? content.contact.location.trim() : undefined;
  const socialDefs = [
    { key: "instagram", label: "Instagram", href: content.contact.socials.instagram },
    { key: "facebook", label: "Facebook", href: content.contact.socials.facebook },
    { key: "youtube", label: "YouTube", href: content.contact.socials.youtube },
    { key: "linkedin", label: "LinkedIn", href: content.contact.socials.linkedin },
  ];
  const socials = socialDefs.filter((item) => filled(item.href));

  const hasAnyContactMethod = Boolean(
    email || phone || (whatsapp && waDigits) || location || socials.length > 0,
  );

  return (
    <>
      <section
        aria-labelledby="contact-page-title"
        className={`py-section ${wash("sage")}`}
      >
        <Container>
          <p className="font-heading text-xs font-semibold tracking-[0.18em] text-pink-700 uppercase">
            {copy.eyebrow}
          </p>
          <h1
            id="contact-page-title"
            className="mt-3 font-heading text-display text-neutral-900 [overflow-wrap:anywhere]"
          >
            {copy.title}
          </h1>
          <p className="mt-4 max-w-[70ch] text-lead text-neutral-600 [overflow-wrap:anywhere]">
            {copy.intro}
          </p>

          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
            <Card style={detailsTone.style} className={`p-6 sm:p-8 ${detailsTone.card}`}>
              <p className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${detailsTone.eyebrow}`}>
                {copy.cardEyebrow}
              </p>
              <h2 className="mt-2 font-heading text-heading text-neutral-900">
                {copy.cardTitle}
              </h2>
              <div className="mt-6">
                {hasAnyContactMethod ? (
                  <ul className="list-none space-y-4 p-0" role="list">
                    {email ? (
                      <li className="min-w-0">
                        <a href={`mailto:${email}`} className={contactLinkClass}>
                          <Mail className="size-5 shrink-0 text-pink-600" aria-hidden="true" />
                          <span className="font-medium [overflow-wrap:anywhere]">{email}</span>
                        </a>
                      </li>
                    ) : null}

                    {phone ? (
                      <li className="min-w-0">
                        {phoneHref ? (
                          <a href={`tel:${phoneHref}`} className={contactLinkClass}>
                            <Phone className="size-5 shrink-0 text-pink-600" aria-hidden="true" />
                            <span className="font-medium [overflow-wrap:anywhere]">{phone}</span>
                          </a>
                        ) : (
                          <span className="inline-flex min-h-11 items-center gap-3 text-neutral-800">
                            <Phone className="size-5 shrink-0 text-pink-600" aria-hidden="true" />
                            <span className="font-medium">{phone}</span>
                          </span>
                        )}
                      </li>
                    ) : null}

                    {whatsapp && waDigits ? (
                      <li className="min-w-0">
                        <a
                          href={`https://wa.me/${waDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={contactLinkClass}
                        >
                          <MessageSquare className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />
                          <span className="font-medium [overflow-wrap:anywhere]">
                            WhatsApp ({whatsapp})
                          </span>
                        </a>
                      </li>
                    ) : null}

                    {location ? (
                      <li className="flex min-h-11 items-center gap-3 text-neutral-700 [overflow-wrap:anywhere]">
                        <MapPin className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>{location}</span>
                      </li>
                    ) : null}

                    {socials.length > 0 ? (
                      <li className={`border-t pt-4 ${detailsTone.divider}`}>
                        <p className={`font-heading text-xs font-semibold tracking-[0.18em] uppercase ${detailsTone.eyebrow}`}>
                          Social profiles
                        </p>
                        <ul className="mt-3 flex flex-wrap gap-4 list-none p-0" role="list">
                          {socials.map((item) => (
                            <li key={item.key}>
                              <a
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={contactLinkClass}
                              >
                                <ExternalLink className="size-4 shrink-0 text-pink-600" aria-hidden="true" />
                                <span>{item.label}</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ) : null}
                  </ul>
                ) : (
                  <p className={detailsTone.body}>Contact details coming soon.</p>
                )}
              </div>
            </Card>

            <Card style={appointmentsTone.style} className={`flex flex-col justify-between p-6 sm:p-8 ${appointmentsTone.card}`}>
              <div>
                <p className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${appointmentsTone.eyebrow}`}>
                  {copy.appointmentsEyebrow}
                </p>
                <h2 className="mt-2 font-heading text-[clamp(1.25rem,2.4vw,1.6rem)] text-neutral-900">
                  {copy.appointmentsTitle}
                </h2>
                <p className={`mt-3 border-l-2 pl-4 text-sm leading-relaxed [overflow-wrap:anywhere] ${appointmentsTone.accentBorder} ${appointmentsTone.body}`}>
                  {copy.appointmentsText}
                </p>
              </div>
              <div className="mt-8 flex flex-col gap-3">
                <Link
                  href={`/book`}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-button bg-neutral-900 px-5 font-semibold text-white shadow-xs hover:bg-black transition"
                >
                  {content.brand.bookLabel}
                </Link>
                <Link
                  href={`/sessions`}
                  className={`inline-flex min-h-11 w-full items-center justify-center rounded-button border px-5 font-semibold transition ${appointmentsTone.button}`}
                >
                  View session options
                </Link>
              </div>
            </Card>
          </div>
        </Container>
      </section>

      {email ? (
        <section
          aria-labelledby="contact-changes-title"
          className={`py-section ${wash("blush")}`}
        >
          <Container>
            <SectionHeading
              id="contact-changes-title"
              eyebrow={copy.changesEyebrow}
              title={copy.changesTitle}
            />
            <p className="mt-4 max-w-[70ch] text-neutral-700 [overflow-wrap:anywhere]">
              To cancel or request a change for a confirmed booking, please email{" "}
              <a
                href={`mailto:${email}`}
                className="font-semibold text-pink-700 underline-offset-4 hover:underline"
              >
                {email}
              </a>{" "}
              as early as possible with your full name and the scheduled session date and time.
            </p>
            <p className="mt-4 max-w-[70ch] text-neutral-700 [overflow-wrap:anywhere]">
              Cancellation notices, rescheduling guidelines, and refund terms are detailed on our{" "}
              <Link
                href="/terms-and-cancellation"
                className="font-semibold text-pink-700 underline-offset-4 hover:underline"
              >
                Terms and cancellation
              </Link>{" "}
              page.
            </p>
          </Container>
        </section>
      ) : null}

      <section
        aria-labelledby="contact-safety-title"
        className={`py-section ${wash("sky")}`}
      >
        <Container>
          <SafetyNotice
            id="contact-safety-title"
            headingLevel="h2"
            heading={content.legalAndSafety.safetyHeading}
            text={content.legalAndSafety.safetyText}
            resources={content.legalAndSafety.safetyResources}
          />
        </Container>
      </section>
    </>
  );
}
