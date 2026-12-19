import Link from "next/link";
import Icon from "@/components/Icon";
import VerseOfDay from "@/components/VerseOfDay";
import WallClock from "@/components/WallClock";
import { base, site } from "@/data/site";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">Welcome to {site.name}</p>
          <h1>Where the Spirit of the Lord is, <em>there is liberty</em></h1>
          <p className="ref">{site.verseRef}</p>
          <p className="just intro">Come and experience the power of God, and find a life of true meaning and freedom.</p>
          <div className="row">
            <Link href="/sermons" className="btn gold">Watch sermons</Link>
            <Link href="/contact" className="btn">Plan a visit</Link>
          </div>
        </div>
        <div className="hero-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${base}/leaders.jpg`} alt="Pastor Precious Anyamene and Apostle Hillary Anyamene" width={1600} height={977} />
        </div>
      </section>
      <VerseOfDay />
      <section className="tiles">
        <Link href="/live" className="tile"><i className="ico"><Icon name="live" /></i><b>Join live</b><span className="sum">Worship with us online.</span></Link>
        <Link href="/bible" className="tile"><i className="ico"><Icon name="book" /></i><b>Bible</b><span className="sum">Read the Word online.</span></Link>
        <Link href="/give" className="tile"><i className="ico"><Icon name="gift" /></i><b>Give</b><span className="sum">Support the ministry.</span></Link>
        <WallClock />
      </section>
    </>
  );
}
