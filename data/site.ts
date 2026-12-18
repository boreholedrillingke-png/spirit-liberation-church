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

import type { Schedule } from "@/lib/schedule";

// LIVE SCHEDULE. The church fills this in. Leave it empty until the real times are known.
// Weekly example (Sunday 10:00 AM): weekly: [{ day: 0, time: "10:00", title: "Sunday Service" }]
// Special example: special: [{ title: "Watchnight", startsAt: "2026-12-31T22:00:00-05:00" }]
// timeZone example: "America/Toronto" (the church's own time zone)
export const schedule: Schedule = { timeZone: "", weekly: [], special: [] };

export type MenuItem = { href: string; label: string; icon: string };
export const menuTop: MenuItem & { sub: string } = { href: "/", label: "Dashboard", icon: "home", sub: "Back to the start" };
export const menuGroups: { title: string; small?: boolean; items: MenuItem[] }[] = [
  { title: "Worship", items: [
    { href: "/sermons", label: "Sermons", icon: "play" },
    { href: "/live", label: "Live", icon: "live" },
    { href: "/events", label: "Events", icon: "calendar" },
  ] },
  { title: "Connect", items: [
    { href: "/prayer", label: "Prayer", icon: "heart" },
    { href: "/give", label: "Give", icon: "gift" },
    { href: "/contact", label: "Contact", icon: "mail" },
  ] },
  { title: "About us", items: [
    { href: "/about", label: "About", icon: "people" },
    { href: "/mission", label: "Mission & Vision", icon: "eye" },
  ] },
  { title: "Policies", small: true, items: [
    { href: "/privacy", label: "Privacy Policy", icon: "shield" },
    { href: "/terms", label: "Terms & Conditions", icon: "doc" },
  ] },
];
