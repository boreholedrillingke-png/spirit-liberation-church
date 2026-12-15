import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Give" };

export default function Give() {
  return (
    <>
      <h1 className="title">Give</h1>
      <section className="narrow stack">
        <p className="just">Thank you for supporting the work of the ministry. You can give by Interac e-Transfer or PayPal.</p>
        <div className="grid two">
          <article className="card"><h2>Interac e-Transfer</h2><p className="just">Send to the church email. Please contact us to confirm the official giving details before you send.</p></article>
          <article className="card"><h2>PayPal</h2><p className="just">Please contact us for the official PayPal link.</p></article>
        </div>
        <Link href="/contact" className="btn gold">Ask for giving details</Link>
      </section>
    </>
  );
}
