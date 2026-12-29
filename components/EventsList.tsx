"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import CardPop from "./CardPop";
import { base, type EventItem } from "@/data/site";

const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
const today = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`; };

function Card({ e }: { e: EventItem }) {
  return (
    <CardPop icon="calendar" title={e.title} summary={fmt(e.date)}>
      {e.poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="poster" src={`${base}${e.poster}`} alt={`${e.title} poster`} loading="lazy" />
      )}
      <p className="center"><b>{fmt(e.date)}</b>{e.time ? <><br />{e.time}</> : null}</p>
      {e.place && <p className="center">{e.place}</p>}
      {e.note && <p className="just">{e.note}</p>}
    </CardPop>
  );
}

/** Upcoming events first; an event moves to "Past events" once its day is over (decided in the visitor's browser). */
export default function EventsList({ events }: { events: EventItem[] }) {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => setT(today()), []);
  const now = t ?? "0000-00-00";
  const upcoming = events.filter((e) => e.date >= now).sort((a, b) => a.date.localeCompare(b.date));
  const past = t ? events.filter((e) => e.date < t).sort((a, b) => b.date.localeCompare(a.date)) : [];
  return (
    <>
      {upcoming.length === 0 ? (
        <div className="empty-wrap">
          <div className="card empty"><h2>No upcoming events</h2>
            <p className="just">New events and services will appear here. To ask about services and times, please <Link href="/contact">contact us</Link>.</p></div>
        </div>
      ) : (
        <div className="cards">{upcoming.map((e) => <Card key={e.title + e.date} e={e} />)}</div>
      )}
      {past.length > 0 && (
        <>
          <h2 className="sub-title">Past events</h2>
          <div className="cards compact">{past.map((e) => <Card key={e.title + e.date} e={e} />)}</div>
        </>
      )}
    </>
  );
}
