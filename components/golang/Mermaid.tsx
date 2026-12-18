"use client";

import { useTheme } from "next-themes";
import { useEffect, useId, useState } from "react";

export function Mermaid({ chart }: { chart: string }) {
  const { resolvedTheme } = useTheme();
  const reactId = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const mermaid = (await import("mermaid")).default;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: resolvedTheme === "dark" ? "dark" : "neutral",
        fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        flowchart: { htmlLabels: true, wrappingWidth: 480, padding: 12 },
      });
      try {
        const { svg: next } = await mermaid.render(`goDiagram${reactId}`, chart.trim());
        if (!cancelled) {
          setFailed(false);
          setSvg(next);
        }
      } catch {
        if (!cancelled) {
          setSvg(null);
          setFailed(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [chart, reactId, resolvedTheme]);

  if (failed) {
    return (
      <pre className="my-6 overflow-x-auto rounded-xl border border-amber-300 bg-amber-50 p-4 text-[15px] leading-7 text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
        {chart}
      </pre>
    );
  }

  return (
    <div className="my-5 overflow-x-auto rounded-xl border border-zinc-200/90 bg-white px-4 py-5 dark:border-zinc-800 dark:bg-zinc-900/50">
      {svg ? (
        <div className="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <div className="py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">Drawing diagram…</div>
      )}
    </div>
  );
}
