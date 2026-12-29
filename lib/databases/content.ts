import fs from "fs";
import path from "path";
import { dbLevelBySlug } from "@/lib/databases/catalog";
import { extractHeadings } from "@/lib/golang/content";

export { extractHeadings };

export function readDbLevelBody(slug: string) {
  const level = dbLevelBySlug(slug);
  if (!level) return null;
  const file = path.join(process.cwd(), "db-study", `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  const body = raw.replace(/^#\s+.+\r?\n+/, "");
  return { level, body };
}
