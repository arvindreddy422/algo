import type { Snippet } from "@/lib/cheatsheets/types";

export function go(title: string, desc: string, code: string, extra: Partial<Snippet> = {}): Snippet {
  return { title, desc, code, lang: "go", ...extra };
}

export function sh(title: string, desc: string, code: string, extra: Partial<Snippet> = {}): Snippet {
  return { title, desc, code, lang: "bash", ...extra };
}

export function yml(title: string, desc: string, code: string, extra: Partial<Snippet> = {}): Snippet {
  return { title, desc, code, lang: "yaml", ...extra };
}

export function text(title: string, desc: string, code: string, extra: Partial<Snippet> = {}): Snippet {
  return { title, desc, code, lang: "plaintext", ...extra };
}
