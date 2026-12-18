import type { Block } from "@/lib/db-design/types";
import { InternalsCode } from "@/components/internals/CodeBlock";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[0.9em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-zinc-950 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

const calloutTone = {
  rule: "border-emerald-200 bg-emerald-50/80 dark:border-emerald-900 dark:bg-emerald-950/30",
  trap: "border-rose-200 bg-rose-50/80 dark:border-rose-900 dark:bg-rose-950/30",
  say: "border-sky-200 bg-sky-50/80 dark:border-sky-900 dark:bg-sky-950/30",
} as const;

function Paragraphs({ text }: { text: string }) {
  return text.split(/\n\n/).map((paragraph, index) => (
    <p key={index} className="text-[15.5px] leading-7 text-zinc-800 dark:text-zinc-200">
      <Rich text={paragraph} />
    </p>
  ));
}

export function DesignBlocks({
  blocks,
  htmlByKey,
}: {
  blocks: Block[];
  htmlByKey: Record<string, string>;
}) {
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        if (block.type === "p") {
          return (
            <p key={index} className="text-[15.5px] leading-7 text-zinc-800 dark:text-zinc-200">
              <Rich text={block.text} />
            </p>
          );
        }
        if (block.type === "h") {
          return (
            <h2 key={index} className="pt-2 text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
              {block.text}
            </h2>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-zinc-800 dark:text-zinc-200">
              {block.items.map((item, itemIndex) => (
                <li key={`${index}-${itemIndex}`}>
                  <Rich text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "sql" || block.type === "py") {
          const html = htmlByKey[String(index)];
          const label = block.type === "sql" ? "SQL" : "Python";
          return (
            <div key={index}>
              {block.caption ? (
                <p className="mb-1 text-[13.5px] leading-6 text-zinc-500 dark:text-zinc-400">
                  <Rich text={block.caption} />
                </p>
              ) : null}
              {html ? (
                <InternalsCode code={block.code.trim()} html={html} label={label} />
              ) : (
                <pre className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[13px] leading-6 dark:border-zinc-800 dark:bg-zinc-900">
                  {block.code.trim()}
                </pre>
              )}
            </div>
          );
        }
        if (block.type === "callout") {
          return (
            <aside key={index} className={`rounded-xl border px-4 py-3 ${calloutTone[block.tone]}`}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                {block.title}
              </p>
              <p className="mt-1 text-[15px] leading-7 text-zinc-800 dark:text-zinc-100">
                <Rich text={block.text} />
              </p>
            </aside>
          );
        }
        if (block.type === "table") {
          return (
            <div key={index} className="space-y-2">
              {block.caption ? (
                <p className="text-[13.5px] leading-6 text-zinc-500 dark:text-zinc-400">
                  <Rich text={block.caption} />
                </p>
              ) : null}
              <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full min-w-[640px] border-collapse text-left text-[14px] leading-6">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400">
                      {block.headers.map((header, headerIndex) => (
                        <th key={`${index}-h-${headerIndex}`} scope="col" className="px-3 py-2 font-medium">
                          <Rich text={header} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {block.rows.map((row, rowIndex) => (
                      <tr key={`${index}-r-${rowIndex}`}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2.5 align-top text-zinc-700 dark:text-zinc-300">
                            <Rich text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }
        const sqlHtml = htmlByKey[`${index}-sql`];
        const pyHtml = htmlByKey[`${index}-py`];
        return (
          <details
            key={index}
            className="group rounded-xl border border-emerald-200 bg-white dark:border-emerald-900 dark:bg-zinc-950"
          >
            <summary className="cursor-pointer list-none px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Reference
              </span>
              <span className="mt-1 block text-[15.5px] font-medium leading-6 text-zinc-950 dark:text-white">
                {block.title}
              </span>
              <span className="mt-1 block text-xs font-medium text-zinc-400 group-open:hidden dark:text-zinc-500">
                Closed until you open it. Draw yours first.
              </span>
            </summary>
            <div className="space-y-3 border-t border-emerald-100 px-4 py-3 dark:border-emerald-950">
              {block.intro ? (
                <p className="text-[15px] leading-7 text-zinc-700 dark:text-zinc-200">
                  <Rich text={block.intro} />
                </p>
              ) : null}
              {block.sql && sqlHtml ? <InternalsCode code={block.sql.trim()} html={sqlHtml} label="SQL" /> : null}
              {block.py && pyHtml ? <InternalsCode code={block.py.trim()} html={pyHtml} label="Python" /> : null}
              <Paragraphs text={block.text} />
            </div>
          </details>
        );
      })}
    </div>
  );
}
