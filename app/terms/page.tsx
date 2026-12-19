import type { Metadata } from "next";
import CardPop from "@/components/CardPop";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Terms & Conditions" };

export default function Terms() {
  return (
    <>
      <h1 className="title">Terms &amp; Conditions</h1>
      <div className="cards compact">
        <CardPop icon="doc" title="Using this site" summary="For worship and fellowship.">
          <p className="just">By using this website you agree to these terms. The site is provided for worship, teaching and fellowship. Please use it respectfully and lawfully.</p>
        </CardPop>
        <CardPop icon="play" title="Content & videos" summary="Owned by the church.">
          <p className="just">Sermons, videos, images and text belong to Spirit Liberation Church unless stated otherwise. You may watch and share links to them. Please do not copy, sell or change them without our permission.</p>
        </CardPop>
        <CardPop icon="gift" title="Giving" summary="Always a free choice.">
          <p className="just">Giving is always voluntary, and it is never required in order to take part in the life of the church. If you choose to give, you are welcome to use the details on our Give page, and you can contact us at any time to confirm them.</p>
        </CardPop>
        <CardPop icon="heart" title="Prayer requests" summary="Not emergency help.">
          <p className="just">We pray for every request we receive. Prayer is not a replacement for emergency, medical, legal or mental health help. If you are in danger or need urgent care, please call your local emergency number.</p>
        </CardPop>
        <CardPop icon="globe" title="Links & accuracy" summary="Outside sites are theirs.">
          <p className="just">We work to keep this website accurate, but service times and events can change. Links to other websites, including YouTube, are provided for your convenience and we are not responsible for their content.</p>
        </CardPop>
        <CardPop icon="mail" title="Changes & contact" summary="Last updated December 2026.">
          <p className="just">We may update these terms from time to time. Questions can be sent to <b className="wrap">{site.email}</b>.</p>
        </CardPop>
      </div>
    </>
  );
}
