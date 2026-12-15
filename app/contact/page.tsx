import type { Metadata } from "next";
import CardPop from "@/components/CardPop";
import CopyEmail from "@/components/CopyEmail";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <>
      <h1 className="title">Contact us</h1>
      <p className="just lead">Send us an email to ask about service times, directions, giving or anything else.</p>
      <div className="cards two">
        <CardPop icon="mail" title="Email us" summary={site.email}>
          <p className="wrap center"><b>{site.email}</b></p>
          <div className="stack">
            <a className="btn gold block" href={`mailto:${site.email}`}>Open my email app</a>
            <CopyEmail email={site.email} />
          </div>
        </CardPop>
        <CardPop icon="play" title="Watch us online" summary="Sermons and live services.">
          <p className="just">Follow our sermons and live services on our YouTube channel. You can also watch them here on this website.</p>
          <a className="btn gold block" href={site.youtube} target="_blank" rel="noopener noreferrer">Open YouTube channel</a>
        </CardPop>
      </div>
    </>
  );
}
