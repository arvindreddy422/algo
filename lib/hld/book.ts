import type { HldPage, HldPartId } from "./types";
import { HLD_PARTS } from "./types";
import { foundationPages } from "./part-foundations";
import { evolutionPages } from "./part-evolution";
import { frameworkPages } from "./part-framework";
import { vol1Pages } from "./part-vol1";
import { vol2Pages } from "./part-vol2";

export const hldPages: HldPage[] = [
  ...foundationPages,
  ...evolutionPages,
  ...frameworkPages,
  ...vol1Pages,
  ...vol2Pages,
];

function assertHldBook(pages: HldPage[]) {
  const slugs = new Set<string>();
  pages.forEach((page, index) => {
    if (page.n !== index + 1) {
      throw new Error(`HLD page ${page.slug} is numbered ${page.n}, expected ${index + 1}`);
    }
    if (!/^[a-z0-9-]+$/.test(page.slug)) {
      throw new Error(`HLD slug must be URL-safe: ${page.slug}`);
    }
    if (slugs.has(page.slug)) {
      throw new Error(`Duplicate HLD slug: ${page.slug}`);
    }
    slugs.add(page.slug);
    if (!HLD_PARTS.some((p) => p.id === page.part)) {
      throw new Error(`Unknown HLD part ${page.part} on ${page.slug}`);
    }
  });
}

assertHldBook(hldPages);

export function hldPageBySlug(slug: string): HldPage | null {
  return hldPages.find((page) => page.slug === slug) ?? null;
}

export function hldNeighbors(slug: string) {
  const index = hldPages.findIndex((page) => page.slug === slug);
  if (index < 0) return { prev: null, next: null, index: -1 };
  return {
    prev: index > 0 ? hldPages[index - 1] : null,
    next: index < hldPages.length - 1 ? hldPages[index + 1] : null,
    index,
  };
}

export function hldPagesInPart(part: HldPartId) {
  return hldPages.filter((page) => page.part === part);
}

export { HLD_PARTS };
