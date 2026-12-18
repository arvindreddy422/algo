import type { LldPage, PartId } from "./types";
import { PARTS } from "./types";
import { roundPages } from "./pages-round";
import { pythonPages } from "./pages-python";
import { solidPages } from "./pages-solid";
import { patternPages } from "./pages-patterns";
import { craftPages } from "./pages-craft";
import { classicPages } from "./pages-classics";
import { productPages } from "./pages-products";
import { roomPages } from "./pages-room";

export const lldPages: LldPage[] = [
  ...roundPages,
  ...pythonPages,
  ...solidPages,
  ...patternPages,
  ...craftPages,
  ...classicPages,
  ...productPages,
  ...roomPages,
];

function assertBook(pages: LldPage[]) {
  const slugs = new Set<string>();
  pages.forEach((page, index) => {
    if (page.n !== index + 1) {
      throw new Error(`LLD page ${page.slug} is numbered ${page.n}, expected ${index + 1}`);
    }
    if (!/^[a-z0-9-]+$/.test(page.slug)) {
      throw new Error(`LLD slug must be a URL segment: ${page.slug}`);
    }
    if (slugs.has(page.slug)) throw new Error(`Duplicate LLD slug ${page.slug}`);
    slugs.add(page.slug);
    if (!PARTS.some((part) => part.id === page.part)) {
      throw new Error(`Unknown part ${page.part} on ${page.slug}`);
    }
  });
}

assertBook(lldPages);

export function lldPageBySlug(slug: string) {
  return lldPages.find((page) => page.slug === slug) ?? null;
}

export function lldNeighbors(slug: string) {
  const index = lldPages.findIndex((page) => page.slug === slug);
  if (index < 0) return { prev: null, next: null, index: -1 };
  return {
    prev: index > 0 ? lldPages[index - 1] : null,
    next: index < lldPages.length - 1 ? lldPages[index + 1] : null,
    index,
  };
}

export function lldPagesInPart(part: PartId) {
  return lldPages.filter((page) => page.part === part);
}

export { PARTS };
