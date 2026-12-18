import type { Metadata } from "next";
import LiveView from "@/components/LiveView";
export const metadata: Metadata = { title: "Live" };

export default function Live() {
  return (
    <>
      <h1 className="title">Live service</h1>
      <LiveView />
    </>
  );
}
