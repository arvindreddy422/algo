import { redirect } from "next/navigation";
import { ImpLinks } from "@/components/imp/ImpLinks";
import { getSessionUser } from "@/lib/sessionUser";

export const metadata = {
  title: "Imp | DSA Coach",
  description: "Save important titles and links to check later.",
};

export default async function ImpPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  return <ImpLinks />;
}
