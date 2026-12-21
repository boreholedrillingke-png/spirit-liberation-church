"use client";
import { useEffect } from "react";
import { base } from "@/data/site";

// The Bible is a standalone page; it sits here between the site's header and footer.
export default function BibleFrame() {
  useEffect(() => {
    document.body.classList.add("bible-embed");
    return () => document.body.classList.remove("bible-embed");
  }, []);
  return (
    <iframe
      title="Holy Bible, King James Version"
      src={`${base}/bible-reader/`}
      className="bible-frame"
      allow="fullscreen"
    />
  );
}
