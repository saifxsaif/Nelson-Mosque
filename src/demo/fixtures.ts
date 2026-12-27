import "server-only";
import { demoInstant } from "./dates";

/*
 * Illustrative demo content. Every item is fictional and is labelled as demo
 * content wherever it is rendered. It is used only when DEMO_MODE is on and the
 * matching Sanity list is empty. Real CMS documents always take precedence.
 */

export const DEMO_NOTICE = "DEMO CONTENT. Illustrative examples only. Not official masjid announcements, events or prayer times.";

export type DemoAnnouncement = {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  publishedAt: string;
  pinned: boolean;
  body: Array<{ _type: "block"; _key: string; style: "normal"; markDefs: []; children: Array<{ _type: "span"; _key: string; text: string; marks: [] }> }>;
  contactLink: null;
};

export type DemoEvent = {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  startsAt: string;
  endsAt: string;
  location: string;
  imagePath: string;
  imageAlt: string;
  body: DemoAnnouncement["body"];
};

function paragraphs(...texts: string[]): DemoAnnouncement["body"] {
  return texts.map((text, i) => ({
    _type: "block" as const,
    _key: `p${i}`,
    style: "normal" as const,
    markDefs: [] as [],
    children: [{ _type: "span" as const, _key: `s${i}`, text, marks: [] as [] }],
  }));
}

/** Demo events, dated relative to the current Nelson date so they stay upcoming. */
export function demoEvents(today: string): DemoEvent[] {
  return [
    {
      _id: "demo-event-breakfast",
      title: "Demo: Community Breakfast",
      slug: "demo-community-breakfast",
      summary: "A shared breakfast for families and neighbours. Fictional demo event.",
      category: "community",
      startsAt: demoInstant(today, 7, 9, 0),
      endsAt: demoInstant(today, 7, 11, 0),
      location: "Demo venue, to be confirmed",
      imagePath: "/demo/gallery-05.png",
      imageAlt: "Illustrative geometric placeholder for a community breakfast",
      body: paragraphs("Illustrative demo event. It is not an official Nelson Masjid event."),
    },
    {
      _id: "demo-event-youth",
      title: "Demo: Youth Programme Evening",
      slug: "demo-youth-programme-evening",
      summary: "An evening of activities and conversation for young people. Fictional demo event.",
      category: "youth",
      startsAt: demoInstant(today, 14, 18, 30),
      endsAt: demoInstant(today, 14, 20, 0),
      location: "Demo venue, to be confirmed",
      imagePath: "/demo/gallery-03.png",
      imageAlt: "Illustrative geometric placeholder for a youth programme",
      body: paragraphs("Illustrative demo event. It is not an official Nelson Masjid event."),
    },
    {
      _id: "demo-event-workshop",
      title: "Demo: Educational Workshop",
      slug: "demo-educational-workshop",
      summary: "A short workshop on reading and reflection. Fictional demo event.",
      category: "educational",
      startsAt: demoInstant(today, 21, 10, 0),
      endsAt: demoInstant(today, 21, 12, 0),
      location: "Demo venue, to be confirmed",
      imagePath: "/demo/gallery-07.png",
      imageAlt: "Illustrative geometric placeholder for an educational workshop",
      body: paragraphs("Illustrative demo event. It is not an official Nelson Masjid event."),
    },
    {
      _id: "demo-event-family",
      title: "Demo: Family Gathering",
      slug: "demo-family-gathering",
      summary: "An afternoon gathering for families with children. Fictional demo event.",
      category: "family",
      startsAt: demoInstant(today, 28, 13, 0),
      endsAt: demoInstant(today, 28, 16, 0),
      location: "Demo venue, to be confirmed",
      imagePath: "/demo/gallery-06.png",
      imageAlt: "Illustrative geometric placeholder for a family gathering",
      body: paragraphs("Illustrative demo event. It is not an official Nelson Masjid event."),
    },
  ];
}

/** Demo announcements, dated relative to today. Fictional examples only. */
export function demoAnnouncements(today: string): DemoAnnouncement[] {
  return [
    {
      _id: "demo-notice-ramadan",
      title: "Demo: Ramadan Preparation Information",
      slug: "demo-ramadan-preparation",
      summary: "Illustrative notice about preparing for the month of Ramadan. Fictional demo content.",
      category: "community",
      publishedAt: demoInstant(today, -3, 9, 0),
      pinned: true,
      body: paragraphs(
        "Illustrative demo notice. It is not an official Nelson Masjid announcement.",
        "A real notice would give the dates, times and arrangements for Ramadan, confirmed by the masjid.",
      ),
      contactLink: null,
    },
    {
      _id: "demo-notice-youth",
      title: "Demo: Youth Programme Registrations",
      slug: "demo-youth-programme-registrations",
      summary: "Illustrative notice about registering for a youth programme. Fictional demo content.",
      category: "education",
      publishedAt: demoInstant(today, -7, 10, 30),
      pinned: false,
      body: paragraphs("Illustrative demo notice. It is not an official Nelson Masjid announcement."),
      contactLink: null,
    },
    {
      _id: "demo-notice-maintenance",
      title: "Demo: Masjid Maintenance Volunteers Wanted",
      slug: "demo-maintenance-volunteers",
      summary: "Illustrative call for volunteers to help with grounds and maintenance. Fictional demo content.",
      category: "volunteers",
      publishedAt: demoInstant(today, -12, 14, 0),
      pinned: false,
      body: paragraphs("Illustrative demo notice. It is not an official Nelson Masjid announcement."),
      contactLink: null,
    },
    {
      _id: "demo-notice-hall",
      title: "Demo: Community Hall Booking Information",
      slug: "demo-hall-booking-information",
      summary: "Illustrative information about booking a community space. Fictional demo content.",
      category: "community",
      publishedAt: demoInstant(today, -20, 8, 15),
      pinned: false,
      body: paragraphs("Illustrative demo notice. It is not an official Nelson Masjid announcement."),
      contactLink: null,
    },
  ];
}

export type DemoGalleryImage = {
  _id: string;
  title: string;
  imagePath: string;
  alt: string;
  caption: string;
  credit: null;
  collection: "architecture" | "ramadan-eid" | "education" | "community";
};

/** Eight illustrative placeholders. They are geometric patterns, not photographs. */
export const DEMO_GALLERY: DemoGalleryImage[] = [
  { _id: "demo-gallery-1", title: "Demo placeholder 1", imagePath: "/demo/gallery-01.png", alt: "Illustrative geometric placeholder pattern in green and gold", caption: "Illustrative placeholder. Not a photograph.", credit: null, collection: "architecture" },
  { _id: "demo-gallery-2", title: "Demo placeholder 2", imagePath: "/demo/gallery-02.png", alt: "Illustrative concentric pattern in ivory and sage", caption: "Illustrative placeholder. Not a photograph.", credit: null, collection: "architecture" },
  { _id: "demo-gallery-3", title: "Demo placeholder 3", imagePath: "/demo/gallery-03.png", alt: "Illustrative diagonal pattern in gold, green and sage", caption: "Illustrative placeholder. Not a photograph.", credit: null, collection: "education" },
  { _id: "demo-gallery-4", title: "Demo placeholder 4", imagePath: "/demo/gallery-04.png", alt: "Illustrative wave pattern in ivory, green and sage", caption: "Illustrative placeholder. Not a photograph.", credit: null, collection: "community" },
  { _id: "demo-gallery-5", title: "Demo placeholder 5", imagePath: "/demo/gallery-05.png", alt: "Illustrative checker pattern in green and ivory", caption: "Illustrative placeholder. Not a photograph.", credit: null, collection: "community" },
  { _id: "demo-gallery-6", title: "Demo placeholder 6", imagePath: "/demo/gallery-06.png", alt: "Illustrative wave stripes in green and sage", caption: "Illustrative placeholder. Not a photograph.", credit: null, collection: "ramadan-eid" },
  { _id: "demo-gallery-7", title: "Demo placeholder 7", imagePath: "/demo/gallery-07.png", alt: "Illustrative arch pattern in ivory, green and gold", caption: "Illustrative placeholder. Not a photograph.", credit: null, collection: "architecture" },
  { _id: "demo-gallery-8", title: "Demo placeholder 8", imagePath: "/demo/gallery-08.png", alt: "Illustrative radial pattern in green and sage", caption: "Illustrative placeholder. Not a photograph.", credit: null, collection: "ramadan-eid" },
];

/**
 * Illustrative prayer day. Only Fajr to Isha start times are shown, with no
 * Iqama, Sunrise or Jumu'ah values. The UI labels it as an illustrative demo.
 */
export const DEMO_PRAYER_DAY = {
  fajr: "05:15",
  dhuhr: "13:25",
  asr: "16:45",
  maghrib: "20:40",
  isha: "22:10",
} as const;

/** Demo About copy. Clearly fictional. Used only where the About CMS document is empty. */
export const DEMO_ABOUT = {
  introduction: paragraphs(
    "Illustrative demo introduction. The masjid's own introduction will appear here once it has been published in the CMS.",
  ),
  mission: paragraphs(
    "Illustrative demo mission statement. Replace with the masjid's approved mission text.",
  ),
  welcome:
    "Illustrative demo welcome message. Visitors are welcome to get in touch with the masjid team.",
  visitCta: "Plan your visit",
  values: [
    { heading: "Demo value: hospitality", text: "Illustrative example text. Not an official masjid value." },
    { heading: "Demo value: learning", text: "Illustrative example text. Not an official masjid value." },
    { heading: "Demo value: community", text: "Illustrative example text. Not an official masjid value." },
  ],
  facilities: [
    { heading: "Demo facility: prayer hall", text: "Illustrative example text. Not a confirmed facility." },
    { heading: "Demo facility: community room", text: "Illustrative example text. Not a confirmed facility." },
  ],
  services: [
    { heading: "Demo service: weekend classes", text: "Illustrative example text. Not a confirmed service." },
    { heading: "Demo service: welcome visits", text: "Illustrative example text. Not a confirmed service." },
  ],
} as const;
