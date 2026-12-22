import type { Metadata } from "next";
import AdminPanel from "@/components/AdminPanel";
export const metadata: Metadata = { title: "Church admin", robots: { index: false, follow: false } };

export default function Admin() {
  return (
    <>
      <h1 className="title">Church admin</h1>
      <div className="narrow"><AdminPanel /></div>
    </>
  );
}
