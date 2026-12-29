export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const site = {
  name: "Spirit Liberation Church",
  verse: "Where the Spirit of the Lord is, there is liberty",
  verseRef: "2 Corinthians 3:17",
  email: "spiritliberationchurch@gmail.com",
  channelId: "UCwJw2N29bglYcJ369Np0snw",
  youtube: "https://www.youtube.com/@Spiritliberationchurch",
};

export type EventItem = { title: string; date: string; time?: string; place?: string; note?: string; poster?: string };

// The church adds events here. Example: { title: "Sunday Service", date: "2026-12-20", time: "10:00 AM", place: "Church hall" }
export const events: EventItem[] = [
  // SAMPLE EVENTS: replace with the church's real ones.
  { title: "Sunday Worship Service", date: "2026-12-20", time: "10:00 AM", place: "Live online and in church", note: "Join us for worship, the Word and prayer. Everyone is welcome." },
  { title: "Prayer & Deliverance Night", date: "2026-12-23", time: "7:00 PM", place: "Live online", note: "An evening of prayer, worship and ministry. Come expecting a touch from God." },
  { title: "Thanksgiving Meeting", date: "2026-12-29", time: "2:00 PM (USA & Canada)", place: "Zoom: Meeting ID 970 933 2307, Passcode 8484", note: "Let's come together to give thanks to God for His goodness, mercy and faithfulness. 1 Thessalonians 5:18 (KJV). UK 7:00 PM, Ghana 7:00 PM, South Africa 9:00 PM, Pakistan 12:00 AM, Nigeria 8:00 PM.", poster: "/events/thanksgiving-2026-12-29.jpg" },
  { title: "Watchnight Service", date: "2026-12-31", time: "10:00 PM", place: "Live online and in church", note: "Cross into the new year in the presence of God with worship and prayer." },
  { title: "New Year Thanksgiving Service", date: "2027-01-03", time: "10:00 AM", place: "Live online and in church", note: "A service of gratitude for what God has done and faith for what He will do." },
];

import type { Schedule } from "@/lib/schedule";

// LIVE SCHEDULE. The church fills this in. Leave it empty until the real times are known.
// Weekly example (Sunday 10:00 AM): weekly: [{ day: 0, time: "10:00", title: "Sunday Service" }]
// Special example: special: [{ title: "Watchnight", startsAt: "2026-12-31T22:00:00-05:00" }]
// timeZone example: "America/Toronto" (the church's own time zone)
// SAMPLE TIMES: change these to the real ones. day: 0 = Sunday, 1 = Monday ... 6 = Saturday. time is 24-hour, in the church's time zone.
export const schedule: Schedule = {
  timeZone: "America/Toronto",
  weekly: [
    { day: 0, time: "10:00", title: "Sunday Worship Service" },
    { day: 2, time: "19:00", title: "Tuesday Prayer Meeting", minutes: 90 },
    { day: 5, time: "19:00", title: "Friday Deliverance Service" },
  ],
  special: [{ title: "Watchnight Service", startsAt: "2026-12-31T22:00:00-05:00", minutes: 180 }],
};

export type MenuItem = { href: string; label: string; icon: string };
export const menuTop: MenuItem & { sub: string } = { href: "/", label: "Dashboard", icon: "home", sub: "Back to the start" };
export const menuGroups: { title: string; small?: boolean; items: MenuItem[] }[] = [
  { title: "Worship", items: [
    { href: "/sermons", label: "Sermons", icon: "play" },
    { href: "/live", label: "Live", icon: "live" },
    { href: "/events", label: "Events", icon: "calendar" },
    { href: "/bible", label: "Bible", icon: "book" },
  ] },
  { title: "Connect", items: [
    { href: "/join", label: "Become a member", icon: "people" },
    { href: "/prayer", label: "Prayer", icon: "heart" },
    { href: "/give", label: "Give", icon: "gift" },
    { href: "/contact", label: "Contact", icon: "mail" },
  ] },
  { title: "About us", items: [
    { href: "/about", label: "About", icon: "people" },
    { href: "/mission", label: "Mission & Vision", icon: "eye" },
  ] },
  { title: "App", small: true, items: [
    { href: "/install", label: "Install the app", icon: "gift" },
  ] },
  { title: "Policies", small: true, items: [
    { href: "/privacy", label: "Privacy Policy", icon: "shield" },
    { href: "/terms", label: "Terms & Conditions", icon: "doc" },
  ] },
];
