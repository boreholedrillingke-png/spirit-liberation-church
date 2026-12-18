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
        <CardPop icon="book" title="Scriptures" summary="Liberty in Christ.">
          <p className="just verse">“If the Son therefore shall make you free, ye shall be free indeed.”</p>
          <p className="center muted-d">John 8:36 (KJV)</p>
          <p className="just verse">“The Spirit of the Lord is upon me, because he hath anointed me to preach the gospel to the poor; he hath sent me to heal the brokenhearted, to preach deliverance to the captives.”</p>
          <p className="center muted-d">Luke 4:18 (KJV)</p>
          <p className="just verse">“Stand fast therefore in the liberty wherewith Christ hath made us free.”</p>
          <p className="center muted-d">Galatians 5:1 (KJV)</p>
          <p className="just verse">“For this purpose the Son of God was manifested, that he might destroy the works of the devil.”</p>
          <p className="center muted-d">1 John 3:8 (KJV)</p>
        </CardPop>
      </div>
    </>
  );
}
