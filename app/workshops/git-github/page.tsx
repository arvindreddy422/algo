import type { Metadata } from "next";
import { WorkshopDeckView } from "@/components/workshops/WorkshopDeckView";
import { gitGithubWorkshop } from "@/lib/workshops/git-github";
import { highlightWorkshopDeck } from "@/lib/workshops/highlight";

export const metadata: Metadata = {
  title: "Git & GitHub Live Workshop | DSA Coach",
  description: gitGithubWorkshop.subtitle,
};

export default async function GitGithubWorkshopPage() {
  const htmlByKey = await highlightWorkshopDeck(gitGithubWorkshop);
  return <WorkshopDeckView deck={gitGithubWorkshop} htmlByKey={htmlByKey} />;
}
