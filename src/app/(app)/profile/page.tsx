import { requireUser } from "@/lib/auth/session";
import { ProfileForm } from "@/components/forms/ProfileForm";
import { VerifyBanner } from "@/components/forms/VerifyBanner";
import { Badge, PageHeader } from "@/components/ui/misc";

export const metadata = { title: "Profile" };

export default async function Page() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Your profile" />
      {!user.emailVerifiedAt && <VerifyBanner email={user.email} />}
      <div className="card p-6">
        <ProfileForm user={user} />
      </div>
      <dl className="card mt-6 grid grid-cols-2 gap-y-3 p-6 text-sm">
        <dt className="text-charcoal-500">Email</dt>
        <dd className="text-right">{user.email} {user.emailVerifiedAt ? <Badge tone="green">Verified</Badge> : <Badge tone="gold">Not verified</Badge>}</dd>
        <dt className="text-charcoal-500">Member since</dt>
        <dd className="text-right">{user.createdAt.toLocaleDateString("en-NG", { dateStyle: "long" })}</dd>
        <dt className="text-charcoal-500">Identity verification (KYC)</dt>
        <dd className="text-right"><Badge tone="gray">Not required yet</Badge></dd>
      </dl>
    </div>
  );
}
