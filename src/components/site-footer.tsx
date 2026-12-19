import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { filled, listedSocials, site, socialChannels, wordmark } from "@/content/site";
import type { EditableSiteContent } from "@/lib/site-content-types";

const defaultMenu = [
  { href: `/about`, label: "About" },
  { href: `/services`, label: "Services" },
  { href: `/sessions`, label: "Sessions" },
  { href: `/events`, label: "Events" },
  { href: `/gallery`, label: "Gallery" },
  { href: `/reviews`, label: "Reviews" },
  { href: `/contact`, label: "Contact" },
];

export function SiteFooter({ content }: { content?: EditableSiteContent }) {
  const year = new Date().getFullYear();
  const menu = content
    ? content.nav.filter((item) => item.visible !== false).map(({ href, label }) => ({ href, label }))
    : defaultMenu;
  const footerNav = [
    { href: "/", label: "Home" },
    ...menu,
    { href: content?.brand.bookHref || "/book", label: content?.brand.bookLabel || "Book a session" },
  ];
  const rawEmail = content ? content.contact.email : site.email;
  const rawPhone = content ? content.contact.phone : site.phone;
  const rawWhatsapp = content ? content.contact.whatsapp : site.whatsapp;
  const rawLocation = content ? content.contact.location : site.location;
  const rawTagline = content ? content.hero.tagline : site.tagline;
  const rawPractitioner = content ? content.brand.practitionerName : site.practitionerName;

  const email = filled(rawEmail) ? rawEmail.trim() : undefined;
  const phone = filled(rawPhone) ? rawPhone.trim() : undefined;
  const whatsapp = filled(rawWhatsapp) ? rawWhatsapp.trim() : undefined;
  const location = filled(rawLocation) ? rawLocation.trim() : undefined;
  const brand = content?.brand.siteName?.trim() || wordmark();

  const socials = content
    ? socialChannels.flatMap((ch) => {
        const href = content.contact.socials[ch.key];
        return filled(href) ? [{ key: ch.key, label: ch.label, href: href.trim() }] : [];
      })
    : listedSocials();

  const waDigits = whatsapp ? whatsapp.replace(/\D/g, "") : "";
  const waUrl = whatsapp?.startsWith("http")
    ? whatsapp
    : waDigits
      ? `https://wa.me/${waDigits}`
      : undefined;

  const hasContact = Boolean(email || phone || waUrl || location);

  return (
    <footer className="border-t border-neutral-800 bg-neutral-950 text-[#EFE4D0]">
      <div className="mx-auto grid max-w-[75rem] gap-10 px-4 sm:px-6 lg:px-8 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="max-w-sm">
          <p className="font-heading text-2xl font-semibold tracking-tight text-white [overflow-wrap:anywhere]">
            {brand}
          </p>
          {filled(rawTagline) ? <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-400">{rawTagline}</p> : null}
          {filled(rawPractitioner) && rawPractitioner !== brand ? (
            <p className="mt-3 text-sm font-medium text-pink-300">{rawPractitioner}</p>
          ) : null}
        </div>

        <nav aria-label="Quick links">
          <h2 className="font-heading text-xs font-bold tracking-[0.18em] text-pink-300 uppercase">
            Quick links
          </h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-4 text-sm sm:mt-3 sm:grid-cols-1 sm:gap-y-2">
            {footerNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[#EFE4D0] inline-flex min-h-10 items-center sm:min-h-0 underline-offset-4 hover:text-pink-200 hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {hasContact ? (
          <div>
            <h2 className="font-heading text-xs font-bold tracking-[0.18em] text-pink-300 uppercase">
              Contact
            </h2>
            <ul className="mt-2 text-sm sm:mt-3 sm:space-y-2">
              {email ? (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="text-[#EFE4D0] inline-flex min-h-10 items-center sm:min-h-0 underline-offset-4 hover:text-pink-200 hover:underline [overflow-wrap:anywhere]"
                  >
                    {email}
                  </a>
                </li>
              ) : null}
              {phone ? (
                <li>
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="text-[#EFE4D0] inline-flex min-h-10 items-center sm:min-h-0 underline-offset-4 hover:text-pink-200 hover:underline"
                  >
                    {phone}
                  </a>
                </li>
              ) : null}
              {waUrl ? (
                <li>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#EFE4D0] inline-flex min-h-10 items-center sm:min-h-0 underline-offset-4 hover:text-pink-200 hover:underline"
                  >
                    WhatsApp
                  </a>
                </li>
              ) : null}
              {location ? <li className="mt-2 text-neutral-400 [overflow-wrap:anywhere] sm:mt-0">{location}</li> : null}
            </ul>
          </div>
        ) : null}

        {socials.length > 0 ? (
          <div>
            <h2 className="font-heading text-xs font-bold tracking-[0.18em] text-pink-300 uppercase">
              Social
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {socials.map((item) => (
                <li key={item.key}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.label} (opens in a new tab)`}
                    className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-pink-300 hover:border-pink-300 hover:bg-white/10 transition"
                  >
                    <ExternalLink className="size-5 shrink-0" aria-hidden={true} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[75rem] flex-col gap-3 px-4 sm:px-6 lg:px-8 py-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between text-sm text-neutral-400">
          <p>© {year} {brand}</p>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy" className="inline-flex min-h-10 items-center hover:text-pink-200 hover:underline sm:min-h-0">
              Privacy
            </Link>
            <Link href="/terms-and-cancellation" className="inline-flex min-h-10 items-center hover:text-pink-200 hover:underline sm:min-h-0">
              Terms and cancellation
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
