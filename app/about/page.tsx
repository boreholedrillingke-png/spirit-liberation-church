import type { Metadata } from "next";
import Image from "next/image";
export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <>
      <h1 className="title">About us</h1>
      <section className="split">
        <div className="stack">
          <article className="card"><h2>Welcome</h2>
            <p className="just">The raw power of God is made manifest here through His bond servant, Apostle Hillary Anyamene.</p></article>
          <article className="card"><h2>Our mandate</h2>
            <p className="just">By the grace of God we have received the mandate to liberate mankind from all satanic oppressions and give life a true meaning.</p></article>
          <article className="card"><h2>Our verse</h2>
            <p className="just">“Where the Spirit of the Lord is, there is liberty.” (2 Corinthians 3:17)</p></article>
        </div>
        <div className="stack">
          <Image className="photo" src="/leaders.jpg" alt="Pastor Precious Anyamene and Apostle Hillary Anyamene" width={415} height={254} />
          <p className="center"><b>Apostle Hillary Anyamene</b><br /><b>Pastor Precious Anyamene</b></p>
        </div>
      </section>
    </>
  );
}
