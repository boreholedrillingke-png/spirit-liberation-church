"use client";
import { useState } from "react";

export default function CopyText({ text, label }: { text: string; label: string }) {
  const [msg, setMsg] = useState(label);
  return (
    <button type="button" className="btn gold" onClick={() => {
      const done = () => setMsg("Copied");
      const fail = () => setMsg("Press and hold the number above to copy it");
      navigator.clipboard ? navigator.clipboard.writeText(text).then(done, fail) : fail();
    }}>{msg}</button>
  );
}
