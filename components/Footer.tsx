import Link from "next/link";
import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="ftr">
      <span>© {new Date().getFullYear()} {site.name}</span>
      <span className="dot">·</span>
      <Link href="/contact">Contact us</Link>
      <span className="dot">·</span>
      <Link href="/privacy">Privacy</Link>
      <span className="dot">·</span>
      <Link href="/terms">Terms</Link>
      <span className="dot">·</span>
      <a href={site.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
      <span className="dot">·</span>
      <Link href="/install" className="ftr-app">Install app</Link>
    </footer>
  );
}
