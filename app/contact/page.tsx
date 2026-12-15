import type { Metadata } from "next";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <>
      <h1 className="title">Contact us</h1>
      <section className="narrow stack">
        <p className="just">We would be glad to hear from you. Send us an email to ask about service times, directions, giving or anything else.</p>
        <article className="card"><h2>Email</h2><p className="wrap"><a href={`mailto:${site.email}`}>{site.email}</a></p></article>
        <article className="card"><h2>Watch us online</h2><p className="just">Follow our sermons and live services on <a href={site.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>.</p></article>
      </section>
    </>
  );
}
