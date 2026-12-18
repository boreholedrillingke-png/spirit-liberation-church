import type { Metadata } from "next";
import CardPop from "@/components/CardPop";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return (
    <>
      <h1 className="title">Privacy Policy</h1>
      <div className="cards compact">
        <CardPop icon="shield" title="What we collect" summary="Very little.">
          <p className="just">This website does not have accounts, and it does not ask you to sign up. We do not collect personal information unless you choose to send it to us, for example by email.</p>
        </CardPop>
        <CardPop icon="heart" title="Prayer requests" summary="Sent by email.">
          <p className="just">When you send a prayer request, it opens your own email app with the message ready. Nothing is stored on this website. We only receive what you choose to send, and we use it to pray for you and to reply.</p>
        </CardPop>
        <CardPop icon="play" title="Videos" summary="Served by YouTube.">
          <p className="just">Sermons and live services are played through YouTube. When you watch a video, YouTube may collect information under its own privacy policy. We use YouTube&apos;s privacy-enhanced mode, which limits tracking until you press play.</p>
        </CardPop>
        <CardPop icon="globe" title="Hosting" summary="Standard server logs.">
          <p className="just">The website is hosted by Cloudflare. Like most hosts, it keeps basic technical records such as visit times and the type of device. We do not use these records to identify you, and this website does not use advertising cookies.</p>
        </CardPop>
        <CardPop icon="people" title="Your rights" summary="Ask us anytime.">
          <p className="just">You may ask us what information we hold about you, ask us to correct it, or ask us to delete it. We will answer as soon as we can.</p>
        </CardPop>
        <CardPop icon="mail" title="Contact & updates" summary="Last updated December 2026.">
          <p className="just">Questions about this policy can be sent to <b className="wrap">{site.email}</b>. We may update this policy, and the date above will change when we do.</p>
        </CardPop>
      </div>
    </>
  );
}
