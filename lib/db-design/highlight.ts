import { highlightCode } from "@/lib/golang/highlight";
import type { DesignPage } from "./types";

export async function highlightDesignPage(page: DesignPage): Promise<Record<string, string>> {
  const jobs: Array<{ key: string; code: string }> = [];
  page.blocks.forEach((block, index) => {
    if (block.type === "sql") jobs.push({ key: String(index), code: block.code });
    if (block.type === "reveal" && block.sql) jobs.push({ key: `${index}-sql`, code: block.sql });
  });

  const entries = await Promise.all(
    jobs.map(async (job) => {
      const html = await highlightCode(job.code.trim(), "sql");
      return [job.key, html] as const;
    })
  );
  return Object.fromEntries(entries);
}
