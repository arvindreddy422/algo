import type { Block } from "@/lib/lld/types";
import { InternalsCode } from "@/components/internals/CodeBlock";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, index) =>
    part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code
        key={index}
        className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[0.9em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={index}>{part}</span>
    )
  );
}

const calloutTone = {
  rule: "border-amber-200 bg-amber-50/80 dark:border-amber-900 dark:bg-amber-950/30",
  trap: "border-rose-200 bg-rose-50/80 dark:border-rose-900 dark:bg-rose-950/30",
  say: "border-emerald-200 bg-emerald-50/80 dark:border-emerald-900 dark:bg-emerald-950/30",
} as const;

export function LldBlocks({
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
              {block.items.map((item) => (
                <li key={item.slice(0, 64)}>
                  <Rich text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "pre") {
          return (
            <div key={index}>
              {block.caption ? (
                <p className="mb-1 text-[13.5px] leading-6 text-stone-500 dark:text-zinc-400">{block.caption}</p>
              ) : null}
              <pre className="overflow-x-auto rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 font-mono text-[13px] leading-6 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                {block.code}
              </pre>
            </div>
          );
        }
        if (block.type === "py") {
          const html = htmlByKey[String(index)];
          return (
            <div key={index}>
              {block.caption ? (
                <p className="mb-1 text-[13.5px] leading-6 text-stone-500 dark:text-zinc-400">{block.caption}</p>
              ) : null}
              {html ? (
                <InternalsCode code={block.code} html={html} label="Python" />
              ) : (
                <pre className="overflow-x-auto rounded-lg border border-stone-200 p-3 text-sm dark:border-zinc-800">{block.code}</pre>
              )}
            </div>
          );
        }
        if (block.type === "callout") {
          return (
            <aside key={index} className={`rounded-xl border px-4 py-3 ${calloutTone[block.tone]}`}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500 dark:text-zinc-400">{block.title}</p>
              <p className="mt-1 text-[15px] leading-7 text-zinc-800 dark:text-zinc-100">
                <Rich text={block.text} />
              </p>
            </aside>
          );
        }
        return (
          <div key={index} className="space-y-2">
            {block.caption ? (
              <p className="text-[13.5px] leading-6 text-stone-500 dark:text-zinc-400">{block.caption}</p>
            ) : null}
            <div className="overflow-x-auto rounded-xl border border-stone-200 dark:border-zinc-800">
              <table className="w-full min-w-[640px] border-collapse text-left text-[14px] leading-6">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400">
                    {block.headers.map((header) => (
                      <th key={header} scope="col" className="px-3 py-2 font-medium">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-zinc-800/80">
                  {block.rows.map((row) => (
                    <tr key={row.join("|").slice(0, 80)}>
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
      })}
    </div>
  );
}
