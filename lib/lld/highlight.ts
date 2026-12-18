import { highlightCode } from "@/lib/golang/highlight";
import type { LldPage } from "./types";

export async function highlightLldPage(page: LldPage): Promise<Record<string, string>> {
  const jobs: Array<{ key: string; code: string }> = [];
  page.blocks.forEach((block, index) => {
    if (block.type === "py") jobs.push({ key: String(index), code: block.code });
    if (block.type === "reveal" && block.py) jobs.push({ key: `${index}-py`, code: block.py });
  });

  const entries = await Promise.all(
    jobs.map(async (job) => {
      const html = await highlightCode(job.code.trim(), "python");
      return [job.key, html] as const;
    })
  );
  return Object.fromEntries(entries);
}
