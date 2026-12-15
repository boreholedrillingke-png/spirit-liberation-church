import type { Metadata } from "next";
import Link from "next/link";
import CardPop from "@/components/CardPop";
import { events } from "@/data/site";
export const metadata: Metadata = { title: "Events" };

export default function Events() {
  const upcoming = events.filter((e) => new Date(e.date) >= new Date(new Date().toDateString()))
    .sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const fmt = (d: string) => new Date(d).toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  return (
    <>
      <h1 className="title">Events</h1>
      {upcoming.length === 0 ? (
        <div className="empty-wrap">
          <div className="card empty"><h2>No events posted yet</h2>
            <p className="just">New events and services will appear on this page. To ask about services and times, please <Link href="/contact">contact us</Link>.</p></div>
        </div>
      ) : (
        <div className="cards">
          {upcoming.map((e) => (
            <CardPop key={e.title + e.date} icon="calendar" title={e.title} summary={fmt(e.date)}>
              <p className="center"><b>{fmt(e.date)}</b>{e.time ? <><br />{e.time}</> : null}</p>
              {e.place && <p className="center">{e.place}</p>}
              {e.note && <p className="just">{e.note}</p>}
            </CardPop>
          ))}
        </div>
      )}
    </>
  );
}
