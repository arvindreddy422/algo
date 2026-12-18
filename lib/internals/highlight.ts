import { highlightCode } from "@/lib/golang/highlight";
import type { BookPage } from "./types";

export async function highlightPage(page: BookPage): Promise<Record<string, string>> {
  const jobs: Array<{ key: string; code: string; lang: string }> = [];
  page.blocks.forEach((block, index) => {
    if (block.type === "sql") jobs.push({ key: String(index), code: block.code, lang: "sql" });
    if (block.type === "py") jobs.push({ key: String(index), code: block.code, lang: "python" });
    if (block.type === "plan") jobs.push({ key: String(index), code: block.code, lang: "text" });
    if (block.type === "qa" && block.sql) jobs.push({ key: `${index}-sql`, code: block.sql, lang: "sql" });
    if (block.type === "qa" && block.plan) jobs.push({ key: `${index}-plan`, code: block.plan, lang: "text" });
  });

  const entries = await Promise.all(
    jobs.map(async (job) => {
      const html = await highlightCode(job.code.trim(), job.lang);
      return [job.key, html] as const;
    })
  );
  return Object.fromEntries(entries);
}
