"use client";
import { usePathname } from "next/navigation";
import { base } from "@/data/site";

const map: Record<string, string> = { "/": "home", "/about": "about", "/give": "give", "/mission": "about" };
const all = ["home", "about", "give"];

export default function Wallpaper() {
  const path = usePathname().replace(/(.)\/$/, "$1");
  const active = map[path];
  return (
    <div aria-hidden="true">
      {all.map((n) => (
        <div key={n} className={`wp${active === n ? " on" : ""}`} style={{ backgroundImage: `url(${base}/wallpapers/${n}.svg)` }} />
      ))}
      <div className={`wpv${active ? " on" : ""}`} />
    </div>
  );
}
