import fs from "fs";
import path from "path";
import { highlightCode } from "@/lib/golang/highlight";
import type { CheatSheet, RenderedSection } from "@/lib/cheatsheets/types";

export async function renderSections(sheet: CheatSheet): Promise<RenderedSection[]> {
  return Promise.all(
    sheet.sections.map(async (section) => ({
      ...section,
      groups: await Promise.all(
        section.groups.map(async (group) => ({
          ...group,
          snippets: await Promise.all(
            group.snippets.map(async (snippet) => ({
              ...snippet,
              html: await highlightCode(snippet.code, snippet.lang ?? "bash"),
            }))
          ),
        }))
      ),
    }))
  );
}

export function readGuide(sheet: CheatSheet) {
  const file = path.join(process.cwd(), "cheatsheets", sheet.guideFile);
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, "utf8");
}
