import type { Metadata } from "next";
import Link from "next/link";
import CardPop from "@/components/CardPop";
import CopyEmail from "@/components/CopyEmail";
import CopyText from "@/components/CopyText";
import { site } from "@/data/site";
export const metadata: Metadata = { title: "Give" };

export default function Give() {
  return (
    <>
      <h1 className="title">Give</h1>
      <p className="just lead">Thank you for your love and your prayers. If the Lord lays it on your heart to bless this ministry, you are most welcome to do so in the ways below. There is never any pressure.</p>
      <div className="cards two">
        <CardPop icon="card" title="Interac e-Transfer" summary="A simple way to bless the ministry.">
          <p className="just">If you wish to give by Interac e-Transfer, you are welcome to use this email address in your bank&apos;s app or website.</p>
          <p className="center"><b className="wrap">{site.email}</b></p>
          <p className="just">Your bank will guide you through the rest. Thank you, and God bless you.</p>
          <CopyEmail email={site.email} />
        </CardPop>
        <CardPop icon="gift" title="Bank transfer" summary="United Bank for Africa (UBA).">
          <p className="just">If you would like to give by bank transfer, you are welcome to use the account below. Thank you, and God bless you.</p>
          <p className="center"><b>United Bank for Africa (UBA)</b><br />Account name: <b>Hillary Anyamene</b><br />Account number: <b>2179111563</b></p>
          <CopyText text="2179111563" label="Copy account number" />
        </CardPop>
        <CardPop icon="globe" title="PayPal" summary="If you prefer to give online.">
          <p className="just">If you prefer PayPal, we would be glad to share the church&apos;s link with you. You are welcome to send us a message and we will gladly reply.</p>
          <Link href="/contact" className="btn gold block">Message us about PayPal</Link>
        </CardPop>
      </div>
    </>
  );
}
