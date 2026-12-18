import type { Metadata } from "next";
import CardPop from "@/components/CardPop";
export const metadata: Metadata = { title: "Mission & Vision" };

export default function Mission() {
  return (
    <>
      <h1 className="title">Mission &amp; Vision</h1>
      <div className="cards compact">
        <CardPop icon="flame" title="Our mission" summary="To liberate mankind.">
          <p className="just">By the grace of God we have received the mandate to liberate mankind from all satanic oppressions and give life a true meaning.</p>
        </CardPop>
        <CardPop icon="eye" title="Our vision" summary="People set free by the Spirit.">
          <p className="just">To see people everywhere set free by the Spirit of the Lord, and living lives of true meaning.</p>
        </CardPop>
        <CardPop icon="cross" title="Our verse" summary="2 Corinthians 3:17">
          <p className="just verse">“Where the Spirit of the Lord is, there is liberty.”</p>
          <p className="center muted-d">2 Corinthians 3:17</p>
        </CardPop>
      </div>
    </>
  );
}
