import type { CheatSheet } from "@/lib/cheatsheets/types";
import type { LearnBlock, LearnLang, LearnLesson, LearnSection } from "./types";

type SheetToLessonOptions = {
  slug: string;
  eyebrow: string;
  title?: string;
  subtitle?: string;
  accent: LearnLesson["accent"];
  readTime: string;
  objectives: string[];
  heroImage?: LearnLesson["heroImage"];
  prev?: LearnLesson["prev"];
  next?: LearnLesson["next"];
  relatedLinks?: LearnLesson["relatedLinks"];
  sectionImages?: Record<string, { src: string; alt: string; caption: string }>;
};

const langMap: Record<string, LearnLang> = {
  bash: "bash",
  plaintext: "plaintext",
  sql: "sql",
  yaml: "yaml",
  ini: "ini",
  python: "python",
  javascript: "javascript",
  go: "go",
  java: "java",
  php: "php",
};

function cleanTitle(title: string) {
  return title.replace(/^\d+\s*·\s*/, "").trim();
}

export function cheatSheetToLesson(sheet: CheatSheet, opts: SheetToLessonOptions): LearnLesson {
  const sections: LearnSection[] = sheet.sections.map((section) => {
    const blocks: LearnBlock[] = [];

    if (section.intro) {
      blocks.push({ type: "p", text: section.intro });
    }

    const customImg = opts.sectionImages?.[section.id];
    if (customImg) {
      blocks.push({
        type: "img",
        src: customImg.src,
        alt: customImg.alt,
        caption: customImg.caption,
      });
    } else if (section.image) {
      blocks.push({
        type: "img",
        src: section.image.src,
        alt: section.image.alt,
        caption: section.image.caption,
      });
    }

    if (section.diagram) {
      blocks.push({
        type: "diagram",
        id: section.diagram.id,
        caption: section.diagram.caption,
      });
    }

    if (section.quick && section.quick.length > 0) {
      blocks.push({
        type: "table",
        caption: "Core actions & syntax at a glance",
        headers: ["Goal / Concept", "Command or Pattern"],
        rows: section.quick.map(([task, cmd]) => [
          task,
          cmd.includes("](") ? cmd : `\`${cmd}\``,
        ]),
      });
    }

    for (const group of section.groups) {
      if (group.title) {
        const badges = [
          group.since ? `PG ${group.since}+` : null,
          ...(group.dialects ?? []),
        ].filter(Boolean);
        blocks.push({
          type: "h",
          text: badges.length > 0 ? `${group.title} (${badges.join(" · ")})` : group.title,
        });
      }

      for (const snippet of group.snippets) {
        const meta: string[] = [];
        if (snippet.since) meta.push(`PG ${snippet.since}+`);
        if (snippet.selfHosted) meta.push("Self-hosted");
        if (snippet.tag) meta.push(snippet.tag);
        const label = [
          snippet.title,
          meta.length > 0 ? meta.join(" · ") : null,
        ]
          .filter(Boolean)
          .join(" — ");

        blocks.push({
          type: "code",
          lang: langMap[snippet.lang ?? "bash"] ?? "plaintext",
          label,
          caption: snippet.desc,
          code: snippet.code,
          output: snippet.output,
          note: snippet.note,
          warn: snippet.warn,
        });
      }

      for (const table of group.tables ?? []) {
        blocks.push({
          type: "table",
          caption: table.title,
          headers: table.columns,
          rows: table.rows,
        });
      }
    }

    return {
      id: section.id,
      title: cleanTitle(section.title),
      summary: section.intro ?? `${cleanTitle(section.title)} concepts, patterns, and traps.`,
      blocks,
    };
  });

  return {
    slug: opts.slug,
    eyebrow: opts.eyebrow,
    title: opts.title ?? sheet.title,
    subtitle: opts.subtitle ?? sheet.subtitle,
    accent: opts.accent,
    readTime: opts.readTime,
    objectives: opts.objectives,
    heroImage: opts.heroImage,
    sections,
    prev: opts.prev,
    next: opts.next,
    relatedLinks: opts.relatedLinks,
  };
}
