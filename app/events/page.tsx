import type { Metadata } from "next";
import EventsList from "@/components/EventsList";
import { events } from "@/data/site";
export const metadata: Metadata = { title: "Events" };

export default function Events() {
  return (
    <>
      <h1 className="title">Events</h1>
      <EventsList events={events} />
    </>
  );
}
