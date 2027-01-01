export type NavItem = {
  href: string;
  label: string;
};

export type SocialLinks = {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  linkedin?: string;
};

export type SiteImageSource = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export const internalPaths = [
  "/about",
  "/services",
  "/sessions",
  "/events",
  "/gallery",
  "/reviews",
  "/contact",
  "/book",
  "/privacy",
  "/terms-and-cancellation",
] as const;

export type InternalPath = (typeof internalPaths)[number];

export const socialChannels = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "youtube", label: "YouTube" },
  { key: "linkedin", label: "LinkedIn" },
] as const satisfies readonly { key: keyof SocialLinks; label: string }[];

/**
 * Public site copy for Dr. Adya Vats practice.
 * Accurately synthesized from client reference documentation, academic background, and official Instagram profile.
 */
export const site = {
  siteName: "Therapy with Dr. Adya",
  tagline:
    "A safe, compassionate, and trauma-informed space to heal, feel empowered, and connect with your truest self.",
  practitionerName: "Dr. Adya Vats",
  email: "adyavats13@gmail.com",
  phone: "" as string,
  whatsapp: undefined as string | undefined,
  location: "Online Sessions (Worldwide) & In-Person by Appointment",
  socials: {
    instagram: "https://www.instagram.com/dr.adya_vats?stkn=MXJ3eXRkZ2tqbjVnMQ%3D%3D&utm_source=qr",
  } as SocialLinks,
  nav: [
    { href: "/about", label: "About" },
    { href: "/services", label: "Services" },
    { href: "/sessions", label: "Sessions" },
    { href: "/events", label: "Events" },
    { href: "/gallery", label: "Gallery" },
    { href: "/reviews", label: "Reviews" },
    { href: "/contact", label: "Contact" },
  ] satisfies NavItem[],
  bookHref: "/book",
  bookLabel: "Book a session",
  businessTimezone: "Asia/Kolkata",
  clientCount: 1000,
  clientCountMarker: undefined as string | undefined,
  home: {
    description:
      "Therapy with Dr. Adya Vats — Trauma-informed psychologist, REBT & CBT therapist, hypnotherapist, and graphologist. Individual psychotherapy, couples therapy, workshops, and clinical supervision.",
    support:
      "Supporting adolescents and adults through anxiety, stress, depression, self-doubt, trauma, relationship concerns, life transitions, and emotional wellbeing.",
    heroImage: {
      src: "/images/hero-space.jpg",
      alt: "Tranquil and welcoming therapy space for Dr. Adya Vats practice",
      width: 1600,
      height: 900,
    } satisfies SiteImageSource,
    aboutTitle: "About Dr. Adya Vats",
    aboutIntro:
      "Hi, I’m Dr. Adya Vats.\nA space where you can come as you are.\n\nWith 5 years of experience, I believe therapy begins with acknowledging what you’re going through, understanding yourself with greater compassion, and finding a way forward with clarity and self-awareness.\n\nMy work is trauma-informed, compassionate, and tailored to you — helping you navigate life’s challenges, understand your patterns, and create meaningful change.\n\nYou don’t have to figure it out alone. Together, we’ll take it one step at a time.",
    portrait: {
      src: "/images/dr-adya-portrait.jpg",
      alt: "Portrait of Dr. Adya Vats, Psychologist and Trauma-Informed Therapist",
      width: 1200,
      height: 1500,
    } satisfies SiteImageSource,
    servicesTitle: "Services",
    servicesIntro:
      "A range of personalised psychological services, professional guidance, and reflective offerings designed to support your wellbeing, personal growth, and journey forward.\n\n*Tailored support for where you are, at your own pace.*",
    sessionsTitle: "Session Options",
    sessionsIntro:
      "Choose a focused 30–40 minute session, an in-depth 50–60 minute session, couples counseling, or a 3-session package.",
    bookingTitle: "Book a session",
    bookingText:
      "Take the first step toward self-compassion and mental clarity. Choose a session and reserve your time.",
    reviewsTitle: "Client Reviews",
    reviewsIntro:
      "Real experiences and heartfelt feedback from individuals Dr. Adya has supported on their healing journeys.",
    eventsTitle: "Events and workshops",
    eventsEmpty:
      "No upcoming public events right now. Inquire directly for school or corporate bookings.",
    galleryTitle: "Gallery",
    galleryEmpty: "Moments from wellness sessions, seminars, and learning workshops.",
    contactTitle: "Contact Dr. Adya",
    contactIntro:
      "Reach out directly for therapy inquiries, institutional workshops, corporate wellness, or clinical supervision.",
  },
  pages: {
    about: {
      title: "About Dr. Adya Vats",
      description:
        "Learn about Dr. Adya Vats, trauma-informed psychologist, REBT & CBT therapist, hypnotherapist, and Ph.D. research scholar dedicated to compassionate mental health support.",
    },
    services: {
      title: "Services",
      description:
        "Explore psychotherapy services, CBT & REBT counseling, hypnotherapy, art therapy, graphology, workshops, and clinical supervision.",
      intro:
        "Explore one-on-one therapy, relationship support, institutional programs, professional mentorship, practical training, and reflective offerings — thoughtfully designed to meet you where you are.",
    },
    sessions: {
      title: "Sessions",
      description:
        "Book confidential individual and couples online therapy sessions, or a 3-session package, with Dr. Adya Vats. Safe, compassionate, and personalized care.",
      intro:
        "Confidential 1-on-1 consultations tailored to your individual needs. Select a session below to book an appointment.",
    },
    events: {
      title: "Events and workshops",
      description:
        "Educational workshops on emotional resilience, school mental health seminars, teacher training, and psychologist supervision.",
      intro:
        "Interactive mental health workshops, institutional seminars, and training programs conducted by Dr. Adya Vats.",
    },
    gallery: {
      title: "Gallery",
      description:
        "Moments from workshops, training sessions, and the healing practice of Dr. Adya Vats.",
      intro:
        "Visual impressions from institutional workshops, student seminars, and wellness spaces.",
    },
    reviews: {
      title: "Reviews",
      description:
        "Read reflections from clients and workshop attendees who have experienced compassionate guidance and healing with Dr. Adya Vats.",
      intro:
        "Real experiences and heartfelt feedback from individuals and organizations Dr. Adya has supported.",
    },
    contact: {
      title: "Contact",
      description:
        "Reach out to Dr. Adya Vats for therapy bookings, corporate seminars, school workshops, or supervision inquiries.",
      intro:
        "Have questions or want to inquire about sessions, workshops, or training? Connect directly via email or Instagram.",
    },
    privacy: {
      title: "Privacy policy",
      description:
        "How your personal details and booking data are collected, used, and protected by this practice. Read our complete privacy policy here.",
      intro:
        "How your personal information is handled when you visit this website or book a session.",
    },
    termsAndCancellation: {
      title: "Terms and cancellation",
      description:
        "Booking terms, payment, cancellation notice, and refund guidelines for sessions and workshops. Review practice policies before booking.",
      intro:
        "Guidelines on booking, payment, cancellation, and rescheduling for sessions with this practice.",
    },
  },
  bookingSteps: [
    "Choose a session.",
    "Pick an available time.",
    "Enter your details.",
    "Pay securely to confirm.",
  ],
  legalLastUpdated: "12 October 2026",
  safetyNotice: {
    heading: "Emergency and crisis support",
    text: "This practice does not provide crisis or emergency support. If you or someone else is in immediate danger, contact your local emergency number.",
    resources: [
      {
        label: "Emergency services (India): 112",
        tel: "112",
      },
      {
        label: "Tele-MANAS, national mental health helpline (India): 14416",
        tel: "14416",
      },
    ],
  },
  policies: {
    paymentTerms:
      "Full payment is taken up front to confirm and reserve your session slot.",
    cancellationNoticeHours: 24,
    refundSummary:
      "Cancellations made at least 24 hours prior to the session time are eligible for rescheduling or refund.",
    reschedulingSummary:
      "You may reschedule your session up to 24 hours before your scheduled appointment time.",
    minorsSummary:
      "Clients under 18 years of age require parental or guardian consent before commencing therapy sessions.",
    selfServeCancel: false,
    selfServeReschedule: false,
    confirmed: true,
  },
} as const;

export function filled(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

const unnamedPractice = "Dr. Adya Vats";
const dummyMarker = /\[(?:DUMMY|PLACEHOLDER)\]/;

export function wordmark(): string {
  if (filled(site.siteName)) {
    return site.siteName;
  }
  if (filled(site.practitionerName)) {
    return site.practitionerName;
  }
  return unnamedPractice;
}

export function positioningLine(): string {
  if (filled(site.tagline)) {
    return site.tagline;
  }
  return "A safe, compassionate, and trauma-informed space to heal and connect with your truest self.";
}

export function visibleClientCount(): number | undefined {
  const marker = site.clientCountMarker;
  if (typeof marker === "string" && dummyMarker.test(marker)) {
    return undefined;
  }
  const count = site.clientCount;
  if (typeof count !== "number" || !Number.isInteger(count) || count <= 0) {
    return undefined;
  }
  return count;
}

export function listedSocials(): { key: string; label: string; href: string }[] {
  return socialChannels.flatMap((item) => {
    const href = site.socials[item.key];
    if (!filled(href)) {
      return [];
    }
    return [{ key: item.key, label: item.label, href: href.trim() }];
  });
}
