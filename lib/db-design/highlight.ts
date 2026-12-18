import { highlightCode } from "@/lib/golang/highlight";
import type { DesignPage } from "./types";

export async function highlightDesignPage(page: DesignPage): Promise<Record<string, string>> {
  const jobs: Array<{ key: string; code: string; lang: string }> = [];
  page.blocks.forEach((block, index) => {
    if (block.type === "sql") jobs.push({ key: String(index), code: block.code, lang: "sql" });
    if (block.type === "py") jobs.push({ key: String(index), code: block.code, lang: "python" });
    if (block.type === "reveal" && block.sql) jobs.push({ key: `${index}-sql`, code: block.sql, lang: "sql" });
    if (block.type === "reveal" && block.py) jobs.push({ key: `${index}-py`, code: block.py, lang: "python" });
  });

  const entries = await Promise.all(
    jobs.map(async (job) => {
      const html = await highlightCode(job.code.trim(), job.lang);
      return [job.key, html] as const;
    })
  );
  return Object.fromEntries(entries);
}
