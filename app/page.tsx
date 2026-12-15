import Link from "next/link";
import { base, site } from "@/data/site";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">Welcome to {site.name}</p>
          <h1>Where the Spirit of the Lord is, <em>there is liberty</em></h1>
          <p className="ref">{site.verseRef}</p>
          <p className="just">Come and experience the power of God, and find a life of true meaning and freedom.</p>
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
      <section className="grid three">
        <Link href="/live" className="card tile"><h3>Join live</h3><p className="just">Worship with us online from wherever you are.</p></Link>
        <Link href="/prayer" className="card tile"><h3>Prayer request</h3><p className="just">Tell us what to pray about with you.</p></Link>
        <Link href="/give" className="card tile"><h3>Give</h3><p className="just">Support the work of the ministry.</p></Link>
      </section>
    </>
  );
}
