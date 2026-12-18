import Link from "next/link";
import type { ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlockView } from "@/components/golang/CodeBlockView";
import { Mermaid } from "@/components/golang/Mermaid";
import { goLevels } from "@/lib/golang/catalog";
import { slugifyHeading } from "@/lib/golang/content";
import { highlightCode } from "@/lib/golang/highlight";

const LANG_LABEL: Record<string, string> = {
  go: "Go",
  bash: "Shell",
  sh: "Shell",
  shell: "Shell",
  sql: "SQL",
  yaml: "YAML",
  yml: "YAML",
  text: "Text",
  plaintext: "Text",
};

function plainText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("");
  if (typeof node === "object" && "props" in node) {
    const props = node.props as { children?: ReactNode };
    return plainText(props.children);
  }
  return "";
}

function headingClass(text: string, base: string) {
  if (text.startsWith("Practice")) return `${base} text-amber-800 dark:text-amber-300`;
  if (text.startsWith("Exit checklist")) return `${base} text-emerald-800 dark:text-emerald-300`;
  return base;
}

function LessonLink({ href, children }: { href?: string; children?: ReactNode }) {
  if (!href) return <span>{children}</span>;
  const file = href.split("#")[0]?.split("/").pop() ?? "";
  if (file.endsWith(".md")) {
    const slug = file.replace(/\.md$/, "");
    const level = goLevels.find((item) => item.slug === slug);
    if (level) {
      return (
        <Link
          href={`/golang/${level.slug}`}
          className="font-medium text-sky-700 underline decoration-sky-400/60 underline-offset-4 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-200"
        >
          {children}
        </Link>
      );
    }
    return <span className="font-mono text-[0.92em] text-zinc-600 dark:text-zinc-300">{children}</span>;
  }
  if (href.startsWith("/")) {
    return (
      <Link
        href={href}
        className="font-medium text-sky-700 underline decoration-sky-400/60 underline-offset-4 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-200"
      >
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-medium text-sky-700 underline decoration-sky-400/60 underline-offset-4 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-200"
    >
      {children}
    </a>
  );
}

export async function GoMarkdown({ markdown }: { markdown: string }) {
  const components: Components = {
    h1: ({ children }) => (
      <h1 className="mb-4 mt-8 text-2xl font-semibold tracking-tight text-zinc-950 first:mt-0 dark:text-white sm:text-3xl">
        {children}
      </h1>
    ),
    h2: ({ children }) => {
      const text = plainText(children);
      const id = slugifyHeading(text);
      return (
        <h2
          id={id}
          className={headingClass(
            text,
            "mb-3 mt-10 scroll-mt-20 border-b border-zinc-200 pb-2 text-xl font-semibold tracking-tight text-zinc-950 dark:border-zinc-800 dark:text-white"
          )}
        >
          {children}
        </h2>
      );
    },
    h3: ({ children }) => (
      <h3 className="mb-2 mt-7 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-lg">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="mb-2 mt-5 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="mb-4 max-w-[74ch] text-[15.5px] leading-7 wrap-break-word text-zinc-700 dark:text-zinc-300">
        {children}
      </p>
    ),
    ul: ({ children }) => (
      <ul className="mb-4 max-w-[74ch] list-disc space-y-1.5 pl-5 text-[15.5px] leading-7 text-zinc-700 marker:text-zinc-400 dark:text-zinc-300 dark:marker:text-zinc-500">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="mb-4 max-w-[74ch] list-decimal space-y-1.5 pl-5 text-[15.5px] leading-7 text-zinc-700 marker:font-medium marker:text-zinc-500 dark:text-zinc-300 dark:marker:text-zinc-400">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="pl-1">{children}</li>,
    strong: ({ children }) => (
      <strong className="font-semibold text-zinc-950 dark:text-zinc-50">{children}</strong>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-5 max-w-[74ch] border-l-2 border-sky-500/70 bg-zinc-50 px-4 py-2 text-zinc-700 dark:border-sky-400/60 dark:bg-zinc-900/60 dark:text-zinc-300">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-8 border-zinc-200 dark:border-zinc-800" />,
    a: ({ href, children }) => <LessonLink href={href}>{children}</LessonLink>,
    code: ({ className, children }) => {
      const lang = /language-([\w-]+)/.exec(className || "")?.[1];
      const text = String(children).replace(/\n$/, "");
      if (!lang) {
        return (
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.88em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
            {children}
          </code>
        );
      }
      if (lang === "mermaid") return <Mermaid chart={text} />;
      return <HighlightedCode code={text} lang={lang} />;
    },
    pre: ({ children }) => <>{children}</>,
    table: ({ children }) => (
      <div
        tabIndex={0}
        role="region"
        aria-label="Reference table"
        className="my-5 overflow-x-auto rounded-xl border border-zinc-200 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 dark:border-zinc-800 dark:bg-zinc-900/40"
      >
        <table className="w-full border-collapse text-left text-[14px] leading-6">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
        {children}
      </thead>
    ),
    th: ({ children }) => <th className="px-4 py-2.5 font-semibold">{children}</th>,
    td: ({ children }) => (
      <td className="border-t border-zinc-100 px-4 py-2.5 align-top text-zinc-700 dark:border-zinc-800/80 dark:text-zinc-300">
        {children}
      </td>
    ),
    tr: ({ children }) => (
      <tr className="even:bg-zinc-50/60 dark:even:bg-zinc-900/30">{children}</tr>
    ),
  };

  return (
    <div className="go-lesson min-w-0 max-w-full">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}

async function HighlightedCode({ code, lang }: { code: string; lang: string }) {
  const html = await highlightCode(code, lang);
  const label = LANG_LABEL[lang] ?? lang;
  return <CodeBlockView code={code} html={html} label={label} />;
}
