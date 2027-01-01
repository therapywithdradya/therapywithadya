import type { ToneName } from "@/lib/card-tones";

export type EditableServiceItem = {
  slug: string;
  eyebrow: string;
  title: string;
  hook: string;
  shortDescription: string;
  longDescription: string;
  topicsHeading?: string;
  highlightsTitle?: string;
  highlights?: string[];
  secondaryHighlightsTitle?: string;
  secondaryHighlights?: string[];
  /** "Approaches may include" line, e.g. "CBT • REBT • Gestalt". */
  approaches?: string;
  /** false hides the card everywhere without deleting it. */
  visible?: boolean;
  metaNote?: string;
  href?: string;
  linkLabel?: string;
  /** Card colour picked in admin; leave unset for the automatic rotation. */
  tone?: ToneName;
};

export type EditableSessionItem = {
  slug: string;
  name: string;
  description: string;
  approaches?: string;
  whoItFor: string;
  durationMinutes: number;
  durationLabel?: string;
  bufferMinutes: number;
  pricePaise: number;
  /** Set for a package: how many sessions the price covers. Duration is for one session. */
  packageSessions?: number;
  /** false hides the session and stops new bookings for it. */
  visible?: boolean;
  /** Card colour picked in admin; leave unset for the automatic rotation. */
  tone?: ToneName;
};

export type EditableApproachItem = {
  name: string;
  desc: string;
  /** Card colour picked in admin; leave unset for the automatic rotation. */
  tone?: ToneName;
};

export type EditableQualificationItem = {
  title: string;
  issuer?: string;
  subtitle?: string;
  description?: string;
  /** Card colour picked in admin; leave unset for the automatic rotation. */
  tone?: ToneName;
};

export type EditableWorkCard = {
  eyebrow: string;
  description: string;
  /** Card colour picked in admin; leave unset for the automatic rotation. */
  tone?: ToneName;
};

export type EditableCrisisResource = {
  label: string;
  tel: string;
};

/** Homepage bands that can be hidden or moved. The hero always comes first. */
export const HOME_SECTION_KEYS = [
  "about",
  "services",
  "sessions",
  "bookingCta",
  "reviews",
  "events",
  "gallery",
  "contact",
] as const;
export type HomeSectionKey = (typeof HOME_SECTION_KEYS)[number];

export const HOME_SECTION_LABELS: Record<HomeSectionKey, string> = {
  about: "About preview",
  services: "Services",
  sessions: "Session options",
  bookingCta: "Book a session banner",
  reviews: "Client reviews",
  events: "Events and workshops",
  gallery: "Gallery",
  contact: "Contact details",
};

export type HomeSectionSetting = { key: HomeSectionKey; visible: boolean };

/** Menu links. Addresses are fixed; only the label and visibility can change. */
export const NAV_HREFS = [
  "/about",
  "/services",
  "/sessions",
  "/events",
  "/gallery",
  "/reviews",
  "/contact",
] as const;
export type NavHref = (typeof NAV_HREFS)[number];
export type NavItemSetting = { href: NavHref; label: string; visible: boolean };

export type TimeWindowSetting = { start: string; end: string };
/** A closed day or range of days, as YYYY-MM-DD in India time. `to` may equal `from`. */
export type BlockedDateRange = { from: string; to: string; note: string };

export type ScheduleSettings = {
  /** Keys "1" (Monday) to "7" (Sunday). An empty list means closed that day. */
  weeklyHours: Record<"1" | "2" | "3" | "4" | "5" | "6" | "7", TimeWindowSetting[]>;
  minNoticeHours: number;
  maxAdvanceDays: number;
  blockedDates: BlockedDateRange[];
};

export type SeoSettings = {
  homeTitle: string;
  homeDescription: string;
  aboutTitle: string;
  aboutDescription: string;
  /** Picture shown when a link is shared on WhatsApp, Instagram and others. Empty uses the default. */
  shareImageUrl: string;
};

export type EditableSiteContent = {
  brand: {
    siteName: string;
    practitionerName: string;
    bookHref: string;
    bookLabel: string;
    clientCount: number;
  };
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    location: string;
    socials: {
      instagram: string;
      facebook: string;
      youtube: string;
      linkedin: string;
    };
    availabilityHours: string;
  };
  hero: {
    tagline: string;
    support: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    imageUrl: string;
    imageAlt: string;
  };
  homeSections: {
    aboutEyebrow: string;
    aboutTitle: string;
    aboutIntro: string;
    portraitUrl: string;
    portraitAlt: string;
    aboutLinkLabel: string;
    servicesEyebrow: string;
    servicesTitle: string;
    servicesIntro: string;
    sessionsEyebrow: string;
    sessionsTitle: string;
    sessionsIntro: string;
    sessionsLinkLabel: string;
    bookingTitle: string;
    bookingText: string;
    reviewsEyebrow: string;
    reviewsTitle: string;
    reviewsIntro: string;
    reviewsLinkLabel: string;
    eventsEyebrow: string;
    eventsTitle: string;
    eventsEmpty: string;
    eventsLinkLabel: string;
    galleryEyebrow: string;
    galleryTitle: string;
    galleryEmpty: string;
    galleryLinkLabel: string;
    contactEyebrow: string;
    contactTitle: string;
    contactIntro: string;
  };
  aboutPage: {
    heroBadges: string[];
    biographyEyebrow: string;
    biographyTitle: string;
    bioParagraphs: string[];
    workEyebrow: string;
    workTitle: string;
    workIntro: string;
    professionalWork: EditableWorkCard[];
    researchEyebrow: string;
    researchTitle: string;
    researchIntro: string;
    researchPapers: string[];
    certificationsEyebrow: string;
    certificationsTitle: string;
    certificationsSummary: string;
    certificationsPhilosophy: string;
    concernsHeading: string;
    concernsSupported: string[];
    concernsOutro: string;
    approachesEyebrow: string;
    approachesTitle: string;
    approachesIntro: string;
    approaches: EditableApproachItem[];
    qualificationsEyebrow: string;
    qualificationsTitle: string;
    qualifications: EditableQualificationItem[];
    philosophyEyebrow: string;
    philosophyTitle: string;
    approach: string;
  };
  servicesPage: {
    eyebrow: string;
    title: string;
    description: string;
    intro: string;
    offeringsEyebrow: string;
    offeringsTitle: string;
    offeringsIntro: string;
  };
  services: EditableServiceItem[];
  sessionsPage: {
    eyebrow: string;
    title: string;
    description: string;
    intro: string;
    packagesTitle: string;
    packagesIntro: string;
    bookingStepsEyebrow: string;
    bookingStepsTitle: string;
    bookingStepsIntro: string;
    bookingSteps: string[];
    bookPageEyebrow: string;
    bookPageTitle: string;
    bookPageIntro: string;
  };
  sessions: EditableSessionItem[];
  pagesCopy: {
    events: {
      eyebrow: string;
      title: string;
      description: string;
      intro: string;
      upcomingEyebrow: string;
      upcomingTitle: string;
      pastEyebrow: string;
      pastTitle: string;
      ctaEyebrow: string;
      ctaTitle: string;
      ctaText: string;
    };
    gallery: {
      eyebrow: string;
      title: string;
      description: string;
      intro: string;
    };
    reviews: {
      eyebrow: string;
      title: string;
      description: string;
      intro: string;
      listEyebrow: string;
      listTitle: string;
      ctaTitle: string;
      ctaText: string;
    };
    contact: {
      eyebrow: string;
      title: string;
      description: string;
      intro: string;
      cardEyebrow: string;
      cardTitle: string;
      appointmentsEyebrow: string;
      appointmentsTitle: string;
      appointmentsText: string;
      changesEyebrow: string;
      changesTitle: string;
    };
    privacy: {
      title: string;
      description: string;
      intro: string;
    };
    termsAndCancellation: {
      title: string;
      description: string;
      intro: string;
    };
  };
  legalAndSafety: {
    legalLastUpdated: string;
    safetyHeading: string;
    safetyText: string;
    safetyResources: EditableCrisisResource[];
    policies: {
      paymentTerms: string;
      cancellationNoticeHours: number;
      refundSummary: string;
      reschedulingSummary: string;
      minorsSummary: string;
      selfServeCancel: boolean;
      selfServeReschedule: boolean;
      confirmed: boolean;
    };
  };
  layout: { home: HomeSectionSetting[] };
  nav: NavItemSetting[];
  schedule: ScheduleSettings;
  seo: SeoSettings;
};

export const DEFAULT_ABOUT_INTRO =
  "Hi, I’m Dr. Adya Vats.\nA space where you can come as you are.\n\nWith 5 years of experience, I believe therapy begins with acknowledging what you’re going through, understanding yourself with greater compassion, and finding a way forward with clarity and self-awareness.\n\nMy work is trauma-informed, compassionate, and tailored to you — helping you navigate life’s challenges, understand your patterns, and create meaningful change.\n\nYou don’t have to figure it out alone. Together, we’ll take it one step at a time.";

export const DEFAULT_SITE_CONTENT: EditableSiteContent = {
  brand: {
    siteName: "Therapy with Dr. Adya",
    practitionerName: "Dr. Adya Vats",
    bookHref: "/book",
    bookLabel: "Book a session",
    clientCount: 1000,
  },
  contact: {
    email: "adyavats13@gmail.com",
    phone: "",
    whatsapp: "",
    location: "Online Sessions (Worldwide) & In-Person by Appointment",
    socials: {
      instagram: "https://www.instagram.com/dr.adya_vats?stkn=MXJ3eXRkZ2tqbjVnMQ%3D%3D&utm_source=qr",
      facebook: "",
      youtube: "",
      linkedin: "",
    },
    availabilityHours: "Monday – Saturday, 10:00 AM – 6:00 PM IST",
  },
  hero: {
    tagline:
      "A safe, compassionate, and trauma-informed space to heal, feel empowered, and connect with your truest self.",
    support:
      "Supporting adolescents and adults through anxiety, stress, depression, self-doubt, trauma, relationship concerns, life transitions, and emotional wellbeing.",
    primaryCtaLabel: "Book a session",
    secondaryCtaLabel: "View session options",
    imageUrl: "/images/hero-space.jpg",
    imageAlt: "Tranquil and welcoming therapy space for Dr. Adya Vats practice",
  },
  homeSections: {
    aboutEyebrow: "About",
    aboutTitle: "About Dr. Adya Vats",
    aboutIntro: DEFAULT_ABOUT_INTRO,
    portraitUrl: "/images/dr-adya-portrait.jpg",
    portraitAlt: "Portrait of Dr. Adya Vats, Psychologist and Trauma-Informed Therapist",
    aboutLinkLabel: "Read more about me",
    servicesEyebrow: "Services",
    servicesTitle: "Services",
    servicesIntro:
      "A range of personalised psychological services, professional guidance, and reflective offerings designed to support your wellbeing, personal growth, and journey forward.\n\n*Tailored support for where you are, at your own pace.*",
    sessionsEyebrow: "Sessions",
    sessionsTitle: "Session Options",
    sessionsIntro:
      "Choose a focused 30–40 minute session, an in-depth 50–60 minute session, couples counseling, or a 3-session package.",
    sessionsLinkLabel: "View full session details",
    bookingTitle: "Book a session",
    bookingText:
      "Take the first step toward self-compassion and mental clarity. Choose a session and reserve your time.",
    reviewsEyebrow: "Reviews",
    reviewsTitle: "Client Reviews",
    reviewsIntro:
      "Real experiences and heartfelt feedback from individuals Dr. Adya has supported on their healing journeys.",
    reviewsLinkLabel: "Read reviews",
    eventsEyebrow: "Events",
    eventsTitle: "Events and workshops",
    eventsEmpty:
      "No upcoming public events right now. Inquire directly for school or corporate bookings.",
    eventsLinkLabel: "View events and workshops",
    galleryEyebrow: "Gallery",
    galleryTitle: "Gallery",
    galleryEmpty: "Moments from wellness sessions, seminars, and learning workshops.",
    galleryLinkLabel: "View the gallery",
    contactEyebrow: "Contact",
    contactTitle: "Contact Dr. Adya",
    contactIntro:
      "Reach out directly for therapy inquiries, institutional workshops, corporate wellness, or clinical supervision.",
  },
  aboutPage: {
    heroBadges: ["5+ Years Experience", "Ph.D. in Psychology"],
    biographyEyebrow: "My Journey",
    biographyTitle: "Biography",
    bioParagraphs: [
      "I’m a psychologist who believes that therapy should feel human.",
      "My journey into psychology began from a deeply personal place. At one point in my own life, I struggled with my mental health and did not have the support or guidance I needed. I found myself wanting to understand what I was feeling, why I was feeling it, and how I could better manage my emotions. I also became curious about understanding people around me — their emotions, experiences, and the ways they navigate life.",
      "That curiosity became the beginning of my journey into psychology. I chose psychology after Class 10, wanting to understand the human mind not just academically, but in a way that could eventually help people feel understood and supported.",
      "Over the years, that personal curiosity grew into a professional commitment, supported by over 5 years of professional experience and years of dedicated academic study and research.",
      "I have completed my Ph.D. in Psychology and have worked with 1000+ clients, supporting adolescents and adults through a wide range of emotional, psychological, and personal challenges.",
      "My approach is compassionate, trauma-informed, and tailored to the individual sitting across from me. I work towards creating a space where you can slow down, reflect, understand your experiences, and make sense of the patterns that may be affecting your present.",
      "I believe therapy is not about having all the answers. Sometimes, it begins with having a space where you can finally ask the questions.",
    ],
    workEyebrow: "Experience",
    workTitle: "My Professional Work",
    workIntro:
      "Supporting students, adults, institutions, and emerging psychologists across therapeutic and educational settings.",
    professionalWork: [
      {
        eyebrow: "School Counseling & Adolescents",
        description:
          "Alongside my private practice, I also work as a School Counsellor, supporting students with their emotional wellbeing, mental health, personal concerns, relationships, academic stress, and overall development. This experience has deepened my understanding of the emotional and psychological needs of adolescents.",
      },
      {
        eyebrow: "Workshops & Supervision",
        description:
          "I also conduct mental health workshops, seminars, and institutional programs for schools, colleges, educational institutions, and corporate teams, and provide supervision for budding psychologists and practical internships and courses for those looking to develop their skills.",
      },
    ],
    researchEyebrow: "Academic Work",
    researchTitle: "My Research",
    researchIntro:
      "My academic and research work focuses on psychological strengths and wellbeing, with particular interest in resilience, hope, optimism, and attitude towards the future.",
    researchPapers: [
      "“Impact of COVID-19 on Resilience and Attitude towards Future”",
      "“Gender-Based Differences in Resilience and Attitude towards Future among Adolescents”",
      "“Resilience, Hope, and Optimism and Their Role in Shaping Future Orientation Post-Pandemic”",
    ],
    certificationsEyebrow: "Credentials & Focus",
    certificationsTitle: "My Certifications & Areas of Support",
    certificationsSummary:
      "I am certified as a CBT & REBT Practitioner, Trauma-Informed Therapist, Hypnotherapist, Art Therapist, Career Counselor, Graphologist, and Tarot Card Reader.",
    certificationsPhilosophy:
      "I believe therapy should never be one-size-fits-all. My work draws from an integrative and flexible approach, adapting to the individual’s needs, concerns, comfort, and goals.",
    concernsHeading: "Concerns & Challenges I Work With",
    concernsSupported: [
      "Anxiety, Stress & Panic Attacks",
      "Depression & Low Mood",
      "Self-Doubt & Low Self-Esteem",
      "Emotional Difficulties & Dysregulation",
      "Relationship & Family Issues",
      "Trauma, Grief & Abuse",
      "OCD & Overthinking",
      "Anger & Emotional Regulation",
      "Confidence & Adjustment Difficulties",
      "Career Concerns & Life Transitions",
      "Burnout & Workplace Stress",
      "Academic, Exam & Performance Concerns",
      "Sleep Difficulties",
      "Disordered Eating & Body-Image Concerns",
      "Decision-Making Difficulties",
      "Identity & Self-Exploration",
      "Boundaries & People-Pleasing",
      "Loneliness & Emotional Dependence",
      "Personal Growth & Self-Awareness",
    ],
    concernsOutro:
      "At the heart of my work is something I learned through my own journey: understanding yourself can be the beginning of changing how you experience your life.\nAnd sometimes, you don’t have to figure it all out alone.",
    approachesEyebrow: "Modalities",
    approachesTitle: "My Approach",
    approachesIntro:
      "My work may draw from the approaches below. The approach is selected and adapted according to your needs, concerns, comfort, and goals.",
    approaches: [
      {
        name: "Cognitive Behavioural Therapy (CBT)",
        desc: "Identifying unhelpful thought patterns and behaviours, and developing healthier ways of thinking and responding.",
      },
      {
        name: "Rational Emotive Behaviour Therapy (REBT)",
        desc: "Challenging rigid or limiting beliefs and building more flexible, balanced ways of looking at yourself and your situation.",
      },
      {
        name: "Gestalt Therapy",
        desc: "Bringing attention to what you are feeling and experiencing in the present moment, to understand yourself more fully.",
      },
      {
        name: "Mindfulness-Based Approaches",
        desc: "Cultivating present-moment awareness and developing a more compassionate relationship with thoughts, emotions, and experiences.",
      },
      {
        name: "Hypnotherapy",
        desc: "Using guided hypnosis to work with the deeper, subconscious patterns that may influence thoughts, emotions, beliefs, and behaviours.",
      },
      {
        name: "Art Therapy",
        desc: "Using creative expression to explore and communicate emotions, experiences, and thoughts that may be difficult to express through words.",
      },
      {
        name: "Graphology",
        desc: "Using handwriting analysis as an exploratory tool for self-reflection and understanding personality and behavioural patterns.",
      },
      {
        name: "Trauma-Informed Approaches",
        desc: "Creating a safe, compassionate, and empowering space that recognises the impact of past experiences while respecting each person’s pace, boundaries, and sense of safety.",
      },
      {
        name: "Emotion-Focused",
        desc: "Helping you understand, process, and make sense of your emotions, rather than simply suppressing or avoiding them.",
      },
    ],
    qualificationsEyebrow: "Credentials & Training",
    qualificationsTitle: "My Certifications",
    qualifications: [
      {
        title: "CBT & REBT",
        subtitle: "REBT & CBT Therapist",
        issuer: "REBT & CBT Therapist",
        description:
          "Using cognitive and behavioural techniques to identify unhelpful thought patterns, challenge limiting beliefs, and develop healthier ways of thinking and responding.",
      },
      {
        title: "Hypnotherapy",
        subtitle: "Hypnotherapist",
        issuer: "Hypnotherapist",
        description:
          "Using guided hypnosis to work with the deeper, subconscious patterns that may influence thoughts, emotions, beliefs, and behaviours, supporting greater self-awareness and therapeutic change.",
      },
      {
        title: "Art Therapy",
        subtitle: "Art Therapist",
        issuer: "Art Therapist",
        description:
          "Using creative expression to explore and communicate emotions, experiences, and thoughts that may be difficult to express through words.",
      },
      {
        title: "Graphology",
        subtitle: "Graphologist",
        issuer: "Graphologist",
        description:
          "Using handwriting analysis as an exploratory tool for self-reflection and understanding personality and behavioural patterns.",
      },
      {
        title: "Career Counselling",
        subtitle: "Career Counselor",
        issuer: "Career Counselor",
        description:
          "Supporting individuals with career exploration, decision-making, transitions, and identifying suitable career directions.",
      },
      {
        title: "Trauma & Grief Counselling",
        subtitle: "Trauma & Grief Counselor",
        issuer: "Trauma & Grief Counselor",
        description:
          "Supporting individuals navigating the emotional impact of traumatic experiences, loss, grief, and significant life changes.",
      },
      {
        title: "Tarot Card Reading",
        subtitle: "Tarot Card Reader",
        issuer: "Tarot Card Reader",
        description:
          "Offering reflective readings for self-exploration, clarity, and personal perspective.",
      },
      {
        title: "Ph.D. in Psychology",
        subtitle: "Doctor of Philosophy",
        issuer: "Doctor of Philosophy",
        description:
          "Dedicated academic study and clinical research focusing on resilience, hope, and optimism.",
      },
    ],
    philosophyEyebrow: "Care Ethos",
    philosophyTitle: "Philosophy of Care",
    approach:
      "My therapeutic approach is grounded in empathy, safety, and non-judgment. I view every client as the author of their own story, providing the tools, perspective, and compassionate containment needed to navigate emotional distress. Drawing from an integrative and flexible approach, the tools we use are selected and adapted according to your needs, concerns, comfort, and goals.",
  },
  servicesPage: {
    eyebrow: "Services",
    title: "Services",
    description:
      "Explore psychotherapy services, CBT & REBT counseling, hypnotherapy, art therapy, graphology, workshops, and clinical supervision.",
    intro:
      "Explore one-on-one therapy, relationship support, institutional programs, professional mentorship, practical training, and reflective offerings — thoughtfully designed to meet you where you are.",
    offeringsEyebrow: "Services",
    offeringsTitle: "What I Offer",
    offeringsIntro:
      "Explore one-on-one therapy, relationship support, institutional programs, professional mentorship, practical training, and reflective offerings — thoughtfully designed to meet you where you are.",
  },
  services: [
    {
      slug: "individual-psychotherapy",
      eyebrow: "01 • INDIVIDUAL SUPPORT",
      title: "Individual Psychotherapy",
      hook: "Feeling overwhelmed, stuck, or unsure where to begin? You’re in the right place.",
      shortDescription:
        "Personalized, trauma-informed therapy to help you understand what you’re experiencing, work through challenges, and move forward with greater clarity and self-compassion.",
      longDescription:
        "Personalized, trauma-informed therapy to help you understand what you’re experiencing, work through challenges, and move forward with greater clarity and self-compassion.\n\nTherapy can offer a space to pause, reflect, understand your patterns, and work towards meaningful change at your own pace.",
      approaches:
        "CBT • REBT • Gestalt • Mindfulness • Hypnotherapy • Art Therapy • Graphology • Trauma-informed approaches",
      metaNote: "Session Options: 30–40 minutes — ₹1,500  •  50–60 minutes — ₹2,000  •  3-session packages from ₹4,200",
      href: "/sessions",
      linkLabel: "View Session Options",
    },
    {
      slug: "couples-therapy",
      eyebrow: "02 • RELATIONSHIPS",
      title: "Couples Therapy",
      hook: "Finding it difficult to communicate, understand each other, or feel connected again?",
      shortDescription:
        "Couples therapy offers a supportive space to communicate openly, understand each other better, work through recurring challenges, and build a healthier, more connected relationship.",
      longDescription:
        "Couples therapy offers a supportive space to communicate openly, understand each other better, work through recurring challenges, and build a healthier, more connected relationship.\n\nThe approach is tailored to the needs of each couple.",
      approaches:
        "CBT • REBT • Gestalt • Mindfulness • Hypnotherapy • Art Therapy • Graphology • Trauma-informed approaches",
      metaNote: "Session Details: Duration 60–75 minutes  •  Fee: ₹3,000",
      href: "/sessions",
      linkLabel: "Book a Couples Session",
    },
    {
      slug: "tarot-reading",
      eyebrow: "03 • INTUITIVE REFLECTION",
      title: "Tarot Card Reading",
      hook: "Looking for a little clarity, reflection, or a different perspective?",
      shortDescription:
        "Tarot readings can offer a reflective space to explore your thoughts, emotions, questions, and the possibilities you may be considering.",
      longDescription:
        "Tarot readings can offer a reflective space to explore your thoughts, emotions, questions, and the possibilities you may be considering.\n\nEach reading is approached with openness and without judgment, helping you reflect on your present situation and gain a different perspective on what may be unfolding in your life.",
      highlightsTitle: "Tarot readings can explore areas such as",
      highlights: [
        "Love & relationships",
        "Career & professional life",
        "Personal growth",
        "Life transitions",
        "Decision-making",
        "Emotional clarity",
        "General guidance",
      ],
      metaNote: "A space to pause, reflect, and see things from a different perspective.",
      href: "/contact",
      linkLabel: "Book a Tarot Reading",
    },
    {
      slug: "workshops",
      eyebrow: "04 • INSTITUTIONAL PROGRAMS",
      title: "Workshops, Seminars & Institutional Programs",
      hook: "Looking to create a healthier, more resilient, and better-functioning environment?",
      shortDescription:
        "Interactive mental health workshops, seminars, and institutional programs for schools, colleges, educational institutions, and corporate teams.",
      longDescription:
        "I conduct interactive mental health workshops, seminars, and institutional programs for schools, colleges, educational institutions, and corporate teams.\n\nEach program is customized according to the needs, concerns, and goals of the institution, making the sessions practical, engaging, and relevant to the people they are designed for.",
      topicsHeading: "Programs can focus on",
      highlightsTitle: "For Schools & Educational Institutions",
      highlights: [
        "Mental health awareness",
        "Stress and exam anxiety",
        "Emotional regulation and coping skills",
        "Building resilience",
        "Self-esteem and confidence",
        "Peer relationships and communication",
        "Bullying and healthy boundaries",
        "Digital wellbeing and screen habits",
        "Teacher wellbeing and burnout",
        "Supporting student mental health",
      ],
      secondaryHighlightsTitle: "For Corporates & Professional Teams",
      secondaryHighlights: [
        "Workplace stress and burnout",
        "Work-life balance and healthy boundaries",
        "Emotional wellbeing at work",
        "Effective communication",
        "Team building and interpersonal relationships",
        "Managing difficult emotions",
        "Resilience and coping strategies",
        "Employee wellbeing",
        "Improving focus, productivity, and work efficiency",
        "Creating a psychologically healthier workplace",
      ],
      metaNote:
        "Programs can also be designed around specific needs identified by your institution, organisation, or team.\nPractical awareness. Meaningful conversations. Skills that can be carried beyond the session.",
      href: "/contact",
      linkLabel: "Enquire About a Workshop",
    },
    {
      slug: "supervision",
      eyebrow: "05 • PROFESSIONAL MENTORSHIP",
      title: "Supervision for Budding Psychologists",
      hook: "Starting your practice but unsure how to navigate the therapy room?",
      shortDescription:
        "Practical guidance for budding psychologists who feel stuck with a client, unsure in a difficult session, or want more confidence in the therapy room.",
      longDescription:
        "You may have studied the theories, but starting your own practice can bring a completely different set of questions.\n\nWhat do I do when I feel stuck with a client?\nHow do I navigate a difficult session?\nWhat if I’m not sure what to do next?\nHow do I feel more confident while taking sessions?\n\nSupervision offers a supportive space where you can bring these concerns and receive practical guidance to navigate your work as a practicing psychologist.\n\nWhether you’re just beginning your practice, feeling unsure about taking sessions, stuck with a particular client, or simply looking for professional guidance — supervision can help you approach your practice with greater clarity and confidence.",
      highlightsTitle: "Supervision can support you with",
      highlights: [
        "Navigating difficult or challenging sessions",
        "Moving forward when you feel stuck with a client",
        "Case discussions and therapeutic planning",
        "Applying therapeutic approaches in practice",
        "Building confidence in the therapy room",
        "Structuring and carrying forward sessions",
        "Reflecting on your therapeutic approach",
        "Professional and ethical guidance",
      ],
      metaNote: "You don’t have to navigate your practice alone.",
      href: "/contact",
      linkLabel: "Enquire About Supervision",
    },
    {
      slug: "internships-courses",
      eyebrow: "06 • PRACTICAL TRAINING",
      title: "Internships & Courses",
      hook: "Want to move beyond learning theories and actually understand how to use them in practice?",
      shortDescription:
        "Upcoming internships and courses focused on practical learning, therapeutic approaches, and the confidence to apply what you learn.",
      longDescription:
        "Psychology is more than knowing the theories. It’s about understanding how to translate what you learn into the therapy room.\n\nMy upcoming internships and courses will focus on practical learning, therapeutic approaches, and developing the confidence to apply what you learn in real-world settings.\n\nThe aim is to help aspiring psychologists learn the approach, understand how it works, practice the skills, and begin integrating them into their own professional practice.",
      highlightsTitle: "Courses may include",
      highlights: [
        "Learning different therapeutic approaches",
        "Understanding the principles behind each therapy",
        "Practical application of therapeutic techniques",
        "Case-based learning",
        "Role plays and simulated therapy sessions",
        "Understanding how to structure therapy sessions",
        "Developing therapeutic skills and confidence",
        "Bridging the gap between theory and practice",
      ],
      metaNote:
        "Coming Soon — Internships • Therapy Courses • Practical Training Programs\nLearn. Practice. Apply. Grow. Stay tuned for upcoming programs.",
      href: "/contact",
      linkLabel: "Stay Tuned for Programs",
    },
  ],
  sessionsPage: {
    eyebrow: "Online Counseling & Therapy",
    title: "Sessions",
    description:
      "Book confidential individual and couples online therapy sessions, or a 3-session package, with Dr. Adya Vats. Safe, compassionate, and personalized care.",
    intro:
      "Confidential 1-on-1 and couples consultations tailored to your individual needs. Select a session below to book an appointment.",
    packagesTitle: "Session packages",
    packagesIntro:
      "Planning to come regularly? Pay once for three sessions. Choose a time for the first one now, and Dr. Adya will arrange the other two with you.",
    bookingStepsEyebrow: "Booking Flow",
    bookingStepsTitle: "How booking works",
    bookingStepsIntro:
      "Reserving a confidential online consultation takes four simple steps.",
    bookingSteps: [
      "Choose a session.",
      "Pick an available time.",
      "Enter your details.",
      "Pay securely to confirm.",
    ],
    bookPageEyebrow: "Appointments & Scheduling",
    bookPageTitle: "Book Your Consultation",
    bookPageIntro:
      "Choose a session format, select a date and time that suits your routine, and confirm your reservation securely.",
  },
  sessions: [
    {
      slug: "individual-therapy-30",
      name: "Individual Therapy (30–40 min)",
      description:
        "A focused, compassionate session tailored to your immediate concerns — helping you understand what you’re experiencing, gain clarity, and take meaningful steps forward.",
      approaches: "CBT • REBT • Mindfulness • Gestalt",
      whoItFor:
        "Adolescents and adults seeking support with anxiety, stress, self-doubt, emotional concerns, relationships, and life challenges.",
      durationMinutes: 40,
      durationLabel: "30–40 minutes",
      bufferMinutes: 15,
      pricePaise: 150000,
    },
    {
      slug: "individual-therapy-60",
      name: "Individual Therapy (50–60 min)",
      description:
        "A deeper therapeutic space to explore your emotions, experiences, patterns, and challenges at your own pace.",
      approaches: "CBT • REBT • Gestalt • Mindfulness • Hypnotherapy • Art Therapy",
      whoItFor:
        "Adolescents and adults navigating anxiety, depression, stress, self-doubt, trauma, relationship concerns, or major life transitions.",
      durationMinutes: 60,
      durationLabel: "50–60 minutes",
      bufferMinutes: 15,
      pricePaise: 200000,
    },
    {
      slug: "couples-therapy",
      name: "Couples Therapy (60–75 min)",
      description:
        "A supportive space for couples to communicate openly, understand each other better, work through recurring challenges, and build a healthier, more connected relationship.",
      approaches: "CBT • REBT • Gestalt • Mindfulness • Hypnotherapy • Art Therapy • Graphology",
      whoItFor:
        "Couples experiencing communication difficulties, recurring conflict, emotional disconnection, relationship challenges, or navigating important life transitions together.",
      durationMinutes: 75,
      durationLabel: "60–75 minutes",
      bufferMinutes: 15,
      pricePaise: 300000,
    },
    {
      slug: "package-3-sessions-40",
      name: "3-Session Package (30–40 min)",
      description:
        "Three focused individual sessions, for steady support with something specific.",
      whoItFor: "",
      durationMinutes: 40,
      durationLabel: "3 × 30–40 minutes",
      bufferMinutes: 15,
      pricePaise: 420000,
      packageSessions: 3,
    },
    {
      slug: "package-3-sessions-60",
      name: "3-Session Package (50–60 min)",
      description:
        "Three longer individual sessions, with more room to explore and work through things.",
      whoItFor: "",
      durationMinutes: 60,
      durationLabel: "3 × 50–60 minutes",
      bufferMinutes: 15,
      pricePaise: 550000,
      packageSessions: 3,
    },
  ],
  pagesCopy: {
    events: {
      eyebrow: "Workshops & Programs",
      title: "Events and workshops",
      description:
        "Educational workshops on emotional resilience, school mental health seminars, teacher training, and psychologist supervision.",
      intro:
        "Interactive mental health workshops, institutional seminars, and training programs conducted by Dr. Adya Vats.",
      upcomingEyebrow: "Schedule",
      upcomingTitle: "Upcoming",
      pastEyebrow: "Archive",
      pastTitle: "Past",
      ctaEyebrow: "Institutional Inquiries",
      ctaTitle: "Get in touch",
      ctaText:
        "Interested in organizing a workshop for your school, college, or organization? Reach out to coordinate custom topics and dates.",
    },
    gallery: {
      eyebrow: "Visual Journal",
      title: "Gallery",
      description:
        "Moments from workshops, training sessions, and the healing practice of Dr. Adya Vats.",
      intro:
        "Visual impressions from institutional workshops, student seminars, and wellness spaces.",
    },
    reviews: {
      eyebrow: "Client Reflections",
      title: "Reviews",
      description:
        "Read reflections from clients and workshop attendees who have experienced compassionate guidance and healing with Dr. Adya Vats.",
      intro:
        "Real experiences and heartfelt feedback from individuals and organizations Dr. Adya has supported.",
      listEyebrow: "Testimonials",
      listTitle: "What clients say",
      ctaTitle: "Ready to book?",
      ctaText:
        "Take the first step towards emotional well-being and personal growth. Book your confidential session today.",
    },
    contact: {
      eyebrow: "Get in Touch",
      title: "Contact",
      description:
        "Reach out to Dr. Adya Vats for therapy bookings, corporate seminars, school workshops, or supervision inquiries.",
      intro:
        "Have questions or want to inquire about sessions, workshops, or training? Connect directly via email or social channels.",
      cardEyebrow: "Direct Channels",
      cardTitle: "Reach out to Dr. Adya Vats",
      appointmentsEyebrow: "Appointments & Programs",
      appointmentsTitle: "Ready to schedule a session?",
      appointmentsText:
        "You can reserve individual therapy (30–40 or 50–60 minutes), couples therapy (60–75 minutes), or a 3-session package directly online. For school workshops, corporate seminars, or supervision, write in directly.",
      changesEyebrow: "Booking Support",
      changesTitle: "Cancel or change a booking",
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
  legalAndSafety: {
    legalLastUpdated: "12 October 2026",
    safetyHeading: "Emergency and crisis support",
    safetyText:
      "This practice does not provide crisis or emergency support. If you or someone else is in immediate danger, contact your local emergency number.",
    safetyResources: [
      { label: "Emergency services (India): 112", tel: "112" },
      { label: "Tele-MANAS, national mental health helpline (India): 14416", tel: "14416" },
    ],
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
  },
  layout: {
    home: HOME_SECTION_KEYS.map((key) => ({ key, visible: true })),
  },
  nav: [
    { href: "/about", label: "About", visible: true },
    { href: "/services", label: "Services", visible: true },
    { href: "/sessions", label: "Sessions", visible: true },
    { href: "/events", label: "Events", visible: true },
    { href: "/gallery", label: "Gallery", visible: true },
    { href: "/reviews", label: "Reviews", visible: true },
    { href: "/contact", label: "Contact", visible: true },
  ],
  schedule: {
    weeklyHours: {
      "1": [{ start: "10:00", end: "18:00" }],
      "2": [{ start: "10:00", end: "18:00" }],
      "3": [{ start: "10:00", end: "18:00" }],
      "4": [{ start: "10:00", end: "18:00" }],
      "5": [{ start: "10:00", end: "18:00" }],
      "6": [{ start: "10:00", end: "18:00" }],
      "7": [],
    },
    minNoticeHours: 12,
    maxAdvanceDays: 60,
    blockedDates: [],
  },
  seo: {
    homeTitle: "Therapy with Dr. Adya",
    homeDescription:
      "Trauma-informed psychologist offering individual psychotherapy, couples therapy, workshops and clinical supervision. CBT, REBT, hypnotherapy and graphology.",
    aboutTitle: "About Dr. Adya Vats",
    aboutDescription:
      "Dr. Adya Vats: trauma-informed psychologist, REBT & CBT therapist, hypnotherapist and Ph.D. research scholar offering compassionate mental health support.",
    shareImageUrl: "",
  },
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Recursively merges partial stored JSON config over DEFAULT_SITE_CONTENT.
 * Arrays are replaced wholesale when non-empty/valid in override so deletions persist.
 */
export function mergeSiteContent(
  base: EditableSiteContent,
  override: unknown,
): EditableSiteContent {
  if (!isPlainObject(override)) {
    return structuredClone(base);
  }

  function mergeObjects(target: unknown, source: unknown): unknown {
    if (Array.isArray(source)) {
      return source;
    }
    if (!isPlainObject(target) || !isPlainObject(source)) {
      return source !== undefined ? source : target;
    }
    const output: Record<string, unknown> = { ...target };
    for (const [key, val] of Object.entries(source)) {
      if (val === undefined) continue;
      if (isPlainObject(val) && isPlainObject(target[key])) {
        output[key] = mergeObjects(target[key], val);
      } else {
        output[key] = val;
      }
    }
    return output;
  }

  return mergeObjects(structuredClone(base), override) as EditableSiteContent;
}

/** True unless an item was switched off in admin. */
export function isVisible(item: { visible?: boolean }): boolean {
  return item.visible !== false;
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Repairs lists that a stored copy may have saved in an older shape:
 * every homepage band and menu link appears exactly once, and schedule values are usable.
 * Called on every read, so a new band added in code shows up even in old saved content.
 */
export function normalizeSiteContent(content: EditableSiteContent): EditableSiteContent {
  const out = content;

  const seenSections = new Set<HomeSectionKey>();
  const home: HomeSectionSetting[] = [];
  for (const item of Array.isArray(out.layout?.home) ? out.layout.home : []) {
    const key = item?.key as HomeSectionKey;
    if (HOME_SECTION_KEYS.includes(key) && !seenSections.has(key)) {
      seenSections.add(key);
      home.push({ key, visible: item.visible !== false });
    }
  }
  for (const key of HOME_SECTION_KEYS) {
    if (!seenSections.has(key)) home.push({ key, visible: true });
  }
  out.layout = { home };

  const storedNav = new Map<string, NavItemSetting>();
  for (const item of Array.isArray(out.nav) ? out.nav : []) {
    if (item && typeof item.href === "string") storedNav.set(item.href, item);
  }
  const navOrder = (Array.isArray(out.nav) ? out.nav : [])
    .map((item) => item?.href)
    .filter((href): href is NavHref => NAV_HREFS.includes(href as NavHref));
  const orderedHrefs = [...new Set([...navOrder, ...NAV_HREFS])];
  out.nav = orderedHrefs.map((href) => {
    const fallback = DEFAULT_SITE_CONTENT.nav.find((n) => n.href === href)!;
    const stored = storedNav.get(href);
    const label = typeof stored?.label === "string" && stored.label.trim() ? stored.label.trim() : fallback.label;
    return { href, label, visible: stored ? stored.visible !== false : true };
  });

  const schedule = out.schedule ?? structuredClone(DEFAULT_SITE_CONTENT.schedule);
  const weeklyHours = { ...DEFAULT_SITE_CONTENT.schedule.weeklyHours };
  for (const day of ["1", "2", "3", "4", "5", "6", "7"] as const) {
    const windows = schedule.weeklyHours?.[day];
    if (Array.isArray(windows)) {
      weeklyHours[day] = windows.filter(
        (w) => w && TIME_RE.test(w.start) && TIME_RE.test(w.end) && w.start < w.end,
      );
    }
  }
  const whole = (value: unknown, fallback: number, min: number, max: number) => {
    const n = Math.round(Number(value));
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  };
  out.schedule = {
    weeklyHours,
    minNoticeHours: whole(schedule.minNoticeHours, 12, 0, 24 * 14),
    maxAdvanceDays: whole(schedule.maxAdvanceDays, 60, 1, 365),
    blockedDates: (Array.isArray(schedule.blockedDates) ? schedule.blockedDates : [])
      .filter((b) => b && DATE_RE.test(b.from) && DATE_RE.test(b.to || b.from))
      .map((b) => {
        const to = b.to && b.to >= b.from ? b.to : b.from;
        return { from: b.from, to, note: typeof b.note === "string" ? b.note : "" };
      }),
  };

  out.seo = { ...DEFAULT_SITE_CONTENT.seo, ...(out.seo ?? {}) };
  return out;
}
