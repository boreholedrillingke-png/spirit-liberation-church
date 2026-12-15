"use client";
import { useRef } from "react";
import Icon from "./Icon";

export default function CardPop({ icon, title, summary, children }: { icon: string; title: string; summary: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="face" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <i className="ico"><Icon name={icon} /></i>
        <span className="face-t"><b>{title}</b><span className="sum">{summary}</span></span>
      </button>
      <dialog ref={ref} className="pop" aria-label={title} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
        <div className="pop-in">
          <button type="button" className="x" aria-label="Close" onClick={() => ref.current?.close()}>×</button>
          <i className="ico big"><Icon name={icon} /></i>
          <h2>{title}</h2>
          <div className="pop-body">{children}</div>
        </div>
      </dialog>
    </>
  );
}
