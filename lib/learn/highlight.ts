import { highlightCode } from "@/lib/golang/highlight";
import type { LearnSection } from "./types";

export async function highlightLearnSections(sections: LearnSection[]): Promise<Record<string, string>> {
  const entries: Array<readonly [string, string]> = [];

  await Promise.all(
    sections.map(async (section) => {
      await Promise.all(
        section.blocks.map(async (block, index) => {
          if (block.type === "code") {
            const html = await highlightCode(block.code.trim(), block.lang);
            entries.push([`${section.id}-${index}`, html]);
          } else if (block.type === "qa" && block.code) {
            const html = await highlightCode(block.code.trim(), block.lang ?? "bash");
            entries.push([`${section.id}-qa-${index}`, html]);
          }
        })
      );
    })
  );

  const map: Record<string, string> = {};
  for (const [key, html] of entries) {
    map[key] = html;
  }
  return map;
}
