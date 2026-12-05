import { redirect } from "next/navigation";
import { PlanBoard } from "@/components/plan/PlanBoard";
import { getSessionUser } from "@/lib/sessionUser";

export const metadata = {
  title: "21 Days | DSA Coach",
  description: "A 21-day list you check off each day, with a streak and a progress track.",
};

export default async function PlanPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  return <PlanBoard />;
}
