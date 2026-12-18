import type { BookPage, PartId } from "./types";
import { PARTS } from "./types";
import { mapPages } from "./part-map";
import { storagePages } from "./part-storage";
import { indexPages } from "./part-indexes";
import { planPages } from "./part-plans";
import { concurrencyPages } from "./part-concurrency";
import { durabilityPages } from "./part-durability";
import { loadPages } from "./part-load";
import { enginePages } from "./part-engines";
import { interviewPagesA } from "./part-interview-a";
import { interviewPagesB } from "./part-interview-b";

export const bookPages: BookPage[] = [
  ...mapPages,
  ...storagePages,
  ...indexPages,
  ...planPages,
  ...concurrencyPages,
  ...durabilityPages,
  ...loadPages,
  ...enginePages,
  ...interviewPagesA,
  ...interviewPagesB,
];

function assertBook(pages: BookPage[]) {
  const slugs = new Set<string>();
  pages.forEach((page, index) => {
    if (page.n !== index + 1) {
      throw new Error(`Internals page ${page.slug} is numbered ${page.n}, expected ${index + 1}`);
    }
    if (!/^[a-z0-9-]+$/.test(page.slug)) {
      throw new Error(`Internals slug must be a URL segment: ${page.slug}`);
    }
    if (slugs.has(page.slug)) throw new Error(`Duplicate internals slug ${page.slug}`);
    slugs.add(page.slug);
    if (!PARTS.some((part) => part.id === page.part)) {
      throw new Error(`Unknown part ${page.part} on ${page.slug}`);
    }
  });
}

assertBook(bookPages);

export function bookPageBySlug(slug: string) {
  return bookPages.find((page) => page.slug === slug) ?? null;
}

export function bookNeighbors(slug: string) {
  const index = bookPages.findIndex((page) => page.slug === slug);
  if (index < 0) return { prev: null, next: null, index: -1 };
  return {
    prev: index > 0 ? bookPages[index - 1] : null,
    next: index < bookPages.length - 1 ? bookPages[index + 1] : null,
    index,
  };
}

export function pagesInPart(part: PartId) {
  return bookPages.filter((page) => page.part === part);
}

export { PARTS };
