import { redirect } from "next/navigation";
import { GoalWizard } from "@/components/forms/GoalWizard";
import { PageHeader } from "@/components/ui/misc";
import { requireUser } from "@/lib/auth/session";

export const metadata = { title: "Create a goal" };

export default async function Page() {
  const user = await requireUser();
  if (!user.emailVerifiedAt) redirect("/dashboard?verify=1");
  return (
    <>
      <PageHeader title="Create a goal" subtitle="Nine quick steps. You can edit most details later." />
      <GoalWizard />
    </>
  );
}
