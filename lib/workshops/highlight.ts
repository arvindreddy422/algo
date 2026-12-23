import { highlightCode } from "@/lib/golang/highlight";
import type { WorkshopDeck } from "./types";

export async function highlightWorkshopDeck(deck: WorkshopDeck): Promise<Record<string, string>> {
  const jobs: Array<{ key: string; code: string; lang: string }> = [];

  deck.slides.forEach((slide) => {
    slide.blocks.forEach((block, bi) => {
      if (block.type === "code") {
        jobs.push({
          key: `slide:${slide.id}:${bi}`,
          code: block.code.trim(),
          lang: block.lang,
        });
      } else if (block.type === "twoPlayer") {
        block.hostSteps.forEach((step, si) => {
          jobs.push({
            key: `slide:${slide.id}:${bi}:host:${si}`,
            code: step.code.trim(),
            lang: step.lang ?? "bash",
          });
        });
        block.friendSteps.forEach((step, si) => {
          jobs.push({
            key: `slide:${slide.id}:${bi}:friend:${si}`,
            code: step.code.trim(),
            lang: step.lang ?? "bash",
          });
        });
      }
    });
  });

  deck.templates.forEach((tpl) => {
    jobs.push({
      key: `tpl:${tpl.id}`,
      code: tpl.code.trim(),
      lang: tpl.lang,
    });
  });

  const entries = await Promise.all(
    jobs.map(async (job) => [job.key, await highlightCode(job.code, job.lang)] as const)
  );

  return Object.fromEntries(entries);
}
