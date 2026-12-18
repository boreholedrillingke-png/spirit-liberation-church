"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { books } from "@/data/books";
import { votd } from "@/data/votd";

const SLOT = 6 * 3600 * 1000; // a new verse every 6 hours

export default function VerseOfDay() {
  const [i, setI] = useState<number | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const pick = () => setI(Math.floor(Date.now() / SLOT) % votd.length);
    pick();
    const id = setInterval(pick, 60000);
    return () => clearInterval(id);
  }, []);
  const v = i === null ? null : votd[i];
  const ref_ = v ? `${books[v[0]][0]} ${v[1]}:${v[2]}` : "";
  return (
    <>
      <button type="button" className="vod" onClick={() => ref.current?.showModal()} disabled={!v}>
        <b>Verse of the day</b>
        <span className="vod-t">{v ? `“${v[3]}” ` : " "}<em>{ref_}</em></span>
      </button>
      <dialog ref={ref} className="pop" aria-label="Verse of the day" onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
        <div className="pop-in">
          <button type="button" className="x" aria-label="Close" onClick={() => ref.current?.close()}>×</button>
          <h2>Verse of the day</h2>
          {v && (
            <>
              <p className="just verse">“{v[3]}”</p>
              <p className="center muted-d">{ref_} (KJV)</p>
              <p className="just">“{v[4]}”</p>
              <p className="center muted-d">{ref_} (WEB)</p>
              <Link className="btn gold block" href={`/bible/?b=${v[0]}&c=${v[1]}&v=${v[2]}`}>Read this chapter</Link>
            </>
          )}
          <p className="center muted-d">A new verse appears every 6 hours.</p>
        </div>
      </dialog>
    </>
  );
}
