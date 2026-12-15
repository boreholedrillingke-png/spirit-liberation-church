import type { Metadata } from "next";
import CardPop from "@/components/CardPop";
import { base } from "@/data/site";
export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <>
      <h1 className="title">About us</h1>
      <div className="cards">
        <CardPop icon="book" title="Welcome" summary="The power of God is made manifest here.">
          <p className="just">Welcome to Spirit Liberation Church. The raw power of God is made manifest here through His bond servant, Apostle Hillary Anyamene.</p>
          <p className="just">Stay connected and be expectant. God bless you.</p>
        </CardPop>
        <CardPop icon="flame" title="Our mandate" summary="To liberate mankind from all oppression.">
          <p className="just">By the grace of God we have received the mandate to liberate mankind from all satanic oppressions and give life a true meaning.</p>
        </CardPop>
        <CardPop icon="people" title="Our leaders" summary="Apostle Hillary and Pastor Precious Anyamene.">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="photo" src={`${base}/leaders.jpg`} alt="Pastor Precious Anyamene and Apostle Hillary Anyamene" width={1600} height={977} />
          <p className="center"><b>Apostle Hillary Anyamene</b><br /><b>Pastor Precious Anyamene</b></p>
        </CardPop>
        <CardPop icon="cross" title="Our verse" summary="2 Corinthians 3:17">
          <p className="just verse">“Where the Spirit of the Lord is, there is liberty.”</p>
          <p className="center muted-d">2 Corinthians 3:17</p>
        </CardPop>
      </div>
    </>
  );
}
