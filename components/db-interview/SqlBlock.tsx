import { highlightCode } from "@/lib/golang/highlight";
import { SqlCodeView } from "./SqlCodeView";

export async function SqlBlock({ code }: { code: string }) {
  const trimmed = code.trim();
  const html = await highlightCode(trimmed, "sql");
  return <SqlCodeView code={trimmed} html={html} />;
}
