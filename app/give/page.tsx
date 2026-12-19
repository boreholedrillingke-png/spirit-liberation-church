import type { Metadata } from "next";
import Link from "next/link";
import CardPop from "@/components/CardPop";
import CopyEmail from "@/components/CopyEmail";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Give" };

export default function Give() {
  return (
    <>
      <h1 className="title">Give</h1>
      <p className="just lead">Thank you for supporting the work of the ministry.</p>
      <div className="cards two">
        <CardPop icon="card" title="Interac e-Transfer" summary="Give from your bank app.">
          <p className="just">You can give by Interac e-Transfer from your bank&apos;s app or website.</p>
          <p className="center"><b className="wrap">{site.email}</b></p>
          <ol className="steps">
            <li>Open your bank&apos;s app and choose Interac e-Transfer.</li>
            <li>Send your gift to the email address above.</li>
          </ol>
          <CopyEmail email={site.email} />
        </CardPop>
        <CardPop icon="globe" title="PayPal" summary="Give online with PayPal.">
          <p className="just">You can give online with PayPal.</p>
          <ol className="steps">
            <li>Contact the church to get the official PayPal link.</li>
            <li>Give only through a link that came from the church.</li>
          </ol>
          <Link href="/contact" className="btn gold block">Ask for the PayPal link</Link>
        </CardPop>
      </div>
    </>
  );
}
