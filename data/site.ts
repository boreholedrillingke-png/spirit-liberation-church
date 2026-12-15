export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const site = {
  name: "Spirit Liberation Church",
  verse: "Where the Spirit of the Lord is, there is liberty",
  verseRef: "2 Corinthians 3:17",
  email: "spiritliberationchurch@gmail.com",
  channelId: "UCwJw2N29bglYcJ369Np0snw",
  youtube: "https://www.youtube.com/@Spiritliberationchurch",
};

export type EventItem = { title: string; date: string; time?: string; place?: string; note?: string };

// The church adds events here. Example: { title: "Sunday Service", date: "2026-12-20", time: "10:00 AM", place: "Church hall" }
export const events: EventItem[] = [];

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/sermons", label: "Sermons" },
  { href: "/live", label: "Live" },
  { href: "/events", label: "Events" },
  { href: "/prayer", label: "Prayer" },
  { href: "/give", label: "Give" },
  { href: "/contact", label: "Contact" },
];
