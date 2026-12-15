import type { Metadata } from "next";
import PrayerForm from "@/components/PrayerForm";
export const metadata: Metadata = { title: "Prayer request" };

export default function Prayer() {
  return (
    <>
      <h1 className="title">Prayer request</h1>
      <p className="just narrow lead">Tell us what to pray about with you. Your request goes to the church by email.</p>
      <div className="narrow"><PrayerForm /></div>
    </>
  );
}
