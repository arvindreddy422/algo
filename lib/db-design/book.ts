import type { DesignPage } from "./types";
import { PARTS, outlinePages } from "./outline";
import { methodPages } from "./part-method";
import { modelPages } from "./part-model";
import { identityPages } from "./part-identity";
import { integrityPages } from "./part-integrity";
import { indexPages } from "./part-indexes";
import { lifetimePages } from "./part-lifetime";
import { patternPages } from "./part-patterns";
import { systemPages } from "./part-systems";
import { rulesPages } from "./part-rules";
import { practicePagesA } from "./part-practice-a";
import { practicePagesB } from "./part-practice-b";

export const designPages: DesignPage[] = [
  ...methodPages,
  ...modelPages,
  ...identityPages,
  ...integrityPages,
  ...indexPages,
  ...lifetimePages,
  ...patternPages,
  ...systemPages,
  ...rulesPages,
  ...practicePagesA,
  ...practicePagesB,
];

function assertBook(pages: DesignPage[]) {
  const expected = outlinePages();
  if (pages.length !== expected.length) {
    throw new Error(`DB design book has ${pages.length} pages, outline has ${expected.length}`);
  }
  const slugs = new Set<string>();
  pages.forEach((page, index) => {
    const slot = expected[index];
    if (page.n !== index + 1) {
      throw new Error(`DB design page ${page.slug} is numbered ${page.n}, expected ${index + 1}`);
    }
    if (page.slug !== slot.slug || page.part !== slot.part) {
      throw new Error(`DB design page ${page.n} is ${page.part}/${page.slug}, outline wants ${slot.part}/${slot.slug}`);
    }
    if (!/^[a-z0-9-]+$/.test(page.slug)) {
      throw new Error(`DB design slug must be a URL segment: ${page.slug}`);
    }
    if (slugs.has(page.slug)) throw new Error(`Duplicate DB design slug ${page.slug}`);
    slugs.add(page.slug);
  });
}

assertBook(designPages);

export function designPageBySlug(slug: string) {
  return designPages.find((page) => page.slug === slug) ?? null;
}

export function designNeighbors(slug: string) {
  const index = designPages.findIndex((page) => page.slug === slug);
  if (index < 0) return { prev: null, next: null, index: -1 };
  return {
    prev: index > 0 ? designPages[index - 1] : null,
    next: index < designPages.length - 1 ? designPages[index + 1] : null,
    index,
  };
}

export function designPagesInPart(part: (typeof PARTS)[number]["id"]) {
  return designPages.filter((page) => page.part === part);
}

export { PARTS };
