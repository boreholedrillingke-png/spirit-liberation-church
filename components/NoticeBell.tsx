"use client";
import { useRef } from "react";
import { markSeen, useMember } from "@/lib/member";

export default function NoticeBell() {
  const { member, items, unread } = useMember();
  const ref = useRef<HTMLDialogElement>(null);
  if (!member) return null;
  const open = () => {
    ref.current?.showModal();
    if (items.length) markSeen(Math.max(...items.map((n) => n.at)));
  };
  return (
    <>
      <button type="button" className="bell" aria-label={unread ? `${unread} new notifications` : "Notifications"} onClick={open}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15z" /><path d="M10 21h4" /></svg>
        {unread > 0 && <b className="bell-n">{unread > 9 ? "9+" : unread}</b>}
      </button>
      <dialog ref={ref} className="pop" aria-label="Notifications" onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
        <div className="pop-in">
          <button type="button" className="x" aria-label="Close" onClick={() => ref.current?.close()}>×</button>
          <h2>Notifications</h2>
          <div className="pop-body">
            <p className="muted-d">Welcome, {member.name}.</p>
            {items.length === 0 && <p>No notifications yet. New messages from the church will appear here.</p>}
            {items.map((n) => (
              <article key={n.id} className="notice">
                <b>{n.title}</b>
                {n.body && <p>{n.body}</p>}
                <small>{new Date(n.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</small>
              </article>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
