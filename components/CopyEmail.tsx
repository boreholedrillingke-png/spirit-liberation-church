"use client";
import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [msg, setMsg] = useState("Copy email address");
  return (
    <button type="button" className="btn gold" onClick={() => {
      const done = () => setMsg("Copied");
      const fail = () => setMsg("Press and hold the address above to copy it");
      navigator.clipboard ? navigator.clipboard.writeText(email).then(done, fail) : fail();
    }}>{msg}</button>
  );
}
