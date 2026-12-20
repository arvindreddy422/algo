import { ChevronRight } from "lucide-react";
import type { HldBlock } from "@/lib/hld/types";
import { InternalsCode } from "@/components/internals/CodeBlock";
import { HldFigure } from "./HldFigures";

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

export function HldBlocks({
  blocks,
  htmlByKey,
}: {
  blocks: HldBlock[];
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
            <h2 key={index} className="pt-3 text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
              {block.text}
            </h2>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-zinc-800 dark:text-zinc-200">
              {block.items.map((item, i) => (
                <li key={`${index}-${i}`}>
                  <Rich text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "code") {
          const html = htmlByKey[String(index)];
          const label = block.label ?? block.lang.toUpperCase();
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
        if (block.type === "figure") {
          return <HldFigure key={index} id={block.id} caption={block.caption} />;
        }
        if (block.type === "img") {
          return (
            <figure
              key={index}
              className="my-5 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={block.src} alt={block.alt} className="w-full h-auto bg-white" />
              <figcaption className="border-t border-zinc-200 px-4 py-2.5 text-[13px] leading-5 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <Rich text={block.caption} />
              </figcaption>
            </figure>
          );
        }
        if (block.type === "table") {
          return (
            <div key={index} className="my-4 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
              {block.caption && (
                <div className="border-b border-zinc-200 bg-zinc-50/70 px-4 py-2 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  <Rich text={block.caption} />
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13.5px] leading-6">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50/60 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
                      {block.headers.map((header, hi) => (
                        <th key={hi} className="px-4 py-2.5 font-semibold">
                          <Rich text={header} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {block.rows.map((row, ri) => (
                      <tr key={ri} className="align-top">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`px-4 py-2.5 ${ci === 0 ? "font-medium text-zinc-950 dark:text-zinc-100" : "text-zinc-700 dark:text-zinc-300"}`}
                          >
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
        if (block.type === "callout") {
          return (
            <div key={index} className={`rounded-xl border px-4 py-3.5 ${calloutTone[block.tone]}`}>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">{block.title}</p>
              <p className="mt-1 text-[14.5px] leading-6 text-zinc-800 dark:text-zinc-200">
                <Rich text={block.text} />
              </p>
            </div>
          );
        }
        if (block.type === "qa") {
          const html = htmlByKey[`qa-${index}`];
          return (
            <div key={index} className="rounded-xl border border-zinc-200 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-900/50 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-orange-100 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
                  {block.level}
                </span>
                <h3 className="text-[15.5px] font-semibold text-zinc-950 dark:text-white">{block.q}</h3>
              </div>
              <p className="text-[14.5px] leading-7 text-zinc-700 dark:text-zinc-300">
                <Rich text={block.a} />
              </p>
              {block.code &&
                (html ? (
                  <InternalsCode code={block.code.trim()} html={html} label="SQL" />
                ) : (
                  <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs text-zinc-100">{block.code.trim()}</pre>
                ))}
            </div>
          );
        }
        if (block.type === "problem") {
          const html = htmlByKey[`prob-${index}`];
          return (
            <div key={index} className="space-y-5">
              <div className="rounded-2xl border border-orange-200/80 bg-orange-50/40 p-5 dark:border-orange-900/60 dark:bg-orange-950/20 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-orange-800 dark:bg-orange-950/80 dark:text-orange-200">
                    Scale: {block.scale}
                  </span>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    Roles: {block.roles}
                  </span>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                    1. Requirements &amp; Constraints
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-[14.5px] leading-6 text-zinc-800 dark:text-zinc-200">
                    {block.requirements.map((req, ri) => (
                      <li key={ri}>
                        <Rich text={req} />
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-orange-700 dark:text-orange-300 mb-1.5">
                    2. Think &amp; Sketch First (Before Opening Solution)
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-[14px] leading-6 text-zinc-700 dark:text-zinc-300">
                    {block.thinkFirst.map((hint, hi) => (
                      <li key={hi}>
                        <Rich text={hint} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <details className="group rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50">
                <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3.5 text-sm font-semibold text-zinc-900 hover:text-orange-700 dark:text-zinc-100 dark:hover:text-orange-300 [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" />
                  <span>Open Reference Architecture, Capacity Math &amp; Why</span>
                </summary>
                <div className="border-t border-zinc-200 px-5 py-5 space-y-5 dark:border-zinc-800">
                  {block.image && (
                    <figure className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={block.image.src} alt={block.image.alt} className="w-full h-auto bg-white" />
                      <figcaption className="border-t border-zinc-200 px-4 py-2.5 text-[13px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                        <Rich text={block.image.caption} />
                      </figcaption>
                    </figure>
                  )}
                  {block.figure && <HldFigure id={block.figure.id} caption={block.figure.caption} />}

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Back-of-the-Envelope Estimation
                    </h4>
                    <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3.5 font-mono text-xs leading-6 text-zinc-100">
                      {block.math.trim()}
                    </pre>
                  </div>

                  {block.apiAndSchema && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                        API Contract &amp; Core Schema
                      </h4>
                      {html ? (
                        <InternalsCode code={block.apiAndSchema.trim()} html={html} label="API / Schema" />
                      ) : (
                        <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3.5 font-mono text-xs leading-6 text-zinc-100">
                          {block.apiAndSchema.trim()}
                        </pre>
                      )}
                    </div>
                  )}

                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Deep Dives &amp; Why Each Design Choice Wins
                    </h4>
                    {block.deepDives.map((dive, di) => (
                      <div key={di} className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
                        <p className="text-sm font-semibold text-zinc-950 dark:text-white">{dive.title}</p>
                        <p className="mt-1 text-[14px] leading-6 text-zinc-700 dark:text-zinc-300">
                          <Rich text={dive.why} />
                        </p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Key Tradeoffs &amp; Bottlenecks
                    </h4>
                    <ul className="list-disc pl-5 space-y-1 text-[14px] leading-6 text-zinc-700 dark:text-zinc-300">
                      {block.tradeoffs.map((t, ti) => (
                        <li key={ti}>
                          <Rich text={t} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </details>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}
