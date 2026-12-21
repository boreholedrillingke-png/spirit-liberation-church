import type { Metadata } from "next";
import BibleFrame from "@/components/BibleFrame";

export const metadata: Metadata = { title: "Bible" };

export default function BiblePage() {
  return <BibleFrame />;
}
