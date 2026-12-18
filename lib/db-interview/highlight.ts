import { highlightCode } from "@/lib/golang/highlight";
import type { Concept, DbTopic } from "./types";

export type SerializableDbTopic = Omit<DbTopic, "icon">;

export function toSerializableTopics(topics: DbTopic[]): SerializableDbTopic[] {
  return topics.map(({ n, slug, short, title, blurb, sde1, sde2, concepts }) => ({
    n,
    slug,
    short,
    title,
    blurb,
    sde1,
    sde2,
    concepts,
  }));
}

export async function highlightConceptsSql(concepts: Concept[]): Promise<Record<string, string>> {
  const entries: Array<[string, string]> = [];
  await Promise.all(
    concepts.map(async (concept) => {
      await Promise.all(
        concept.rungs.map(async (rung, idx) => {
          if (!rung.sql) return;
          const html = await highlightCode(rung.sql.trim(), "sql");
          entries.push([`${concept.id}-${idx}`, html]);
        })
      );
    })
  );
  return Object.fromEntries(entries);
}
