import fs from "fs";
import path from "path";
import { goLevelBySlug } from "@/lib/golang/catalog";

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function extractHeadings(markdown: string): Array<{ id: string; text: string }> {
  const lines = markdown.split(/\r?\n/);
  const headings: Array<{ id: string; text: string }> = [];
  let inFence = false;

  for (const line of lines) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^##\s+(.+)$/.exec(line);
    if (match) {
      const text = match[1].replace(/`/g, "").trim();
      headings.push({ id: slugifyHeading(text), text });
    }
  }
  return headings;
}

export function readLevelBody(slug: string) {
  const level = goLevelBySlug(slug);
  if (!level) return null;
  const file = path.join(process.cwd(), "golang", `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  const body = raw.replace(/^#\s+.+\r?\n+/, "");
  return { level, body };
}
