import type { Metadata } from "next";
import JoinForm from "@/components/JoinForm";
export const metadata: Metadata = { title: "Become a member" };

export default function Join() {
  return (
    <>
      <h1 className="title">Become a member</h1>
      <p className="just narrow lead">Join our church family. Members receive notifications from the church right here on the site.</p>
      <div className="narrow"><JoinForm /></div>
    </>
  );
}
