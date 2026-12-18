import { books } from "@/data/books";

export type Tr = "kjv" | "web";
export const trName: Record<Tr, string> = { kjv: "King James Version", web: "World English Bible" };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const names = books.map(([n]) => norm(n));
const alias: Record<string, string> = {
  gen: "genesis", ex: "exodus", exo: "exodus", lev: "leviticus", num: "numbers", deut: "deuteronomy", dt: "deuteronomy", josh: "joshua", judg: "judges",
  "1sam": "1samuel", "2sam": "2samuel", "1kgs": "1kings", "2kgs": "2kings", "1ki": "1kings", "2ki": "2kings", "1chr": "1chronicles", "2chr": "2chronicles",
  neh: "nehemiah", esth: "esther", ps: "psalms", psalm: "psalms", psa: "psalms", prov: "proverbs", pr: "proverbs", eccl: "ecclesiastes", ecc: "ecclesiastes",
  song: "songofsolomon", sos: "songofsolomon", songofsongs: "songofsolomon", isa: "isaiah", jer: "jeremiah", lam: "lamentations", ezek: "ezekiel", eze: "ezekiel",
  dan: "daniel", hos: "hosea", mic: "micah", nah: "nahum", hab: "habakkuk", zeph: "zephaniah", hag: "haggai", zech: "zechariah", mal: "malachi",
  matt: "matthew", mt: "matthew", mk: "mark", mrk: "mark", lk: "luke", luk: "luke", jn: "john", joh: "john", rom: "romans", "1cor": "1corinthians", "2cor": "2corinthians",
  gal: "galatians", eph: "ephesians", phil: "philippians", php: "philippians", col: "colossians", "1thess": "1thessalonians", "2thess": "2thessalonians",
  "1tim": "1timothy", "2tim": "2timothy", tit: "titus", phm: "philemon", philem: "philemon", heb: "hebrews", jas: "james", "1pet": "1peter", "2pet": "2peter",
  "1jn": "1john", "2jn": "2john", "3jn": "3john", rev: "revelation", revelations: "revelation", obad: "obadiah", jon: "jonah", jud: "jude",
};

export type Ref = { b: number; c: number; v?: number };

/** Understands "John 3:16", "jn 3", "1 cor 13", "Psalm 23". Returns null if it is not a reference. */
export function parseRef(input: string): Ref | null {
  const m = input.trim().match(/^((?:[1-3]\s*)?[a-z.\s]+?)\s*(\d+)?(?:\s*[: .]\s*(\d+))?$/i);
  if (!m) return null;
  const key = norm(m[1]);
  if (key.length < 2) return null;
  const full = alias[key] ?? key;
  let b = names.indexOf(full);
  if (b < 0) b = names.findIndex((n) => n.startsWith(full));
  if (b < 0) return null;
  const c = Math.min(Math.max(Number(m[2] ?? 1), 1), books[b][1]);
  return { b, c, v: m[3] ? Number(m[3]) : undefined };
}

const cache = new Map<string, string[][]>();
export async function loadBook(tr: Tr, b: number, base: string): Promise<string[][]> {
  const k = `${tr}/${b}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const r = await fetch(`${base}/bible/${tr}/${b}.json`);
  if (!r.ok) throw new Error("load");
  const j = (await r.json()) as string[][];
  cache.set(k, j);
  return j;
}
