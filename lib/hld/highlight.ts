import { highlightCode } from "@/lib/golang/highlight";
import type { HldBlock } from "./types";

export async function highlightHldBlocks(blocks: HldBlock[]): Promise<Record<string, string>> {
  const entries = await Promise.all(
    blocks.map(async (block, index) => {
      if (block.type === "code") {
        const html = await highlightCode(block.code.trim(), block.lang);
        return [String(index), html] as const;
      }
      if (block.type === "qa" && block.code) {
        const html = await highlightCode(block.code.trim(), "sql");
        return [`qa-${index}`, html] as const;
      }
      if (block.type === "problem" && block.apiAndSchema) {
        const html = await highlightCode(block.apiAndSchema.trim(), "sql");
        return [`prob-${index}`, html] as const;
      }
      return null;
    }),
  );

  const map: Record<string, string> = {};
  for (const entry of entries) {
    if (entry) map[entry[0]] = entry[1];
  }
  return map;
}
