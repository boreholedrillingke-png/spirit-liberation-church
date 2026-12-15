import type { Metadata } from "next";
import Link from "next/link";
import { events } from "@/data/site";
export const metadata: Metadata = { title: "Events" };

export default function Events() {
  const upcoming = events.filter((e) => new Date(e.date) >= new Date(new Date().toDateString()))
    .sort((a, b) => +new Date(a.date) - +new Date(b.date));
  return (
    <>
      <h1 className="title">Events</h1>
      {upcoming.length === 0 ? (
        <div className="card empty"><h2>No events posted yet</h2>
          <p className="just">New events and services will appear on this page. To ask about services and times, please <Link href="/contact">contact us</Link>.</p></div>
      ) : (
        <div className="grid">
          {upcoming.map((e) => (
            <article key={e.title + e.date} className="card">
              <p className="eyebrow">{new Date(e.date).toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}{e.time ? ` · ${e.time}` : ""}</p>
              <h2>{e.title}</h2>
              {e.place && <p>{e.place}</p>}
              {e.note && <p className="just">{e.note}</p>}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
