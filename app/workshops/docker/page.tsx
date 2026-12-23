import type { Metadata } from "next";
import { WorkshopDeckView } from "@/components/workshops/WorkshopDeckView";
import { dockerWorkshop } from "@/lib/workshops/docker";
import { highlightWorkshopDeck } from "@/lib/workshops/highlight";

export const metadata: Metadata = {
  title: "Docker & Compose Live Workshop | DSA Coach",
  description: dockerWorkshop.subtitle,
};

export default async function DockerWorkshopPage() {
  const htmlByKey = await highlightWorkshopDeck(dockerWorkshop);
  return <WorkshopDeckView deck={dockerWorkshop} htmlByKey={htmlByKey} />;
}
