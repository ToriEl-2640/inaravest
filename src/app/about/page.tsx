import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "About" };

export default function Page() {
  return (
    <section className="container-page max-w-3xl py-16">
      <p className="eyebrow">About InaraVest</p>
      <h1 className="text-4xl font-semibold">Gifts that keep giving</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-charcoal-500">
        <p>
          In Nigeria, milestones are shared. Weddings, graduations, new babies and new businesses bring whole
          communities together. InaraVest helps that generosity build something that lasts.
        </p>
        <p>
          Instead of another set of plates, you can invite people to contribute towards a goal you care about. It
          should feel like inviting people into something meaningful, not asking for money.
        </p>
        <p>
          InaraVest is not a bank and does not custody customer funds. Payments and any future investing are
          designed to run through licensed Nigerian partners.
        </p>
      </div>
      <div className="mt-8">
        <ButtonLink href="/signup">Create a Goal</ButtonLink>
      </div>
    </section>
  );
}
