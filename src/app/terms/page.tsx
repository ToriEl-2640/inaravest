export const metadata = { title: "Terms and Conditions" };

export default function Page() {
  return (
    <section className="container-page max-w-3xl py-16">
      <p className="eyebrow">Draft</p>
      <h1 className="text-4xl font-semibold">Terms and Conditions</h1>
      <p className="mt-4 rounded-xl border border-gold-500/40 bg-gold-300/20 p-4 text-sm text-charcoal-700">
        This is a draft outline for development. It has not been reviewed by a lawyer and must be replaced with
        reviewed text before launch.
      </p>
      <div className="mt-6 space-y-4 leading-relaxed text-charcoal-500">
        <p>Final wording will cover the topics below.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Who can use InaraVest and account responsibilities.</li><li>How contributions, fees and refunds work.</li><li>Investment risk: values can rise or fall.</li><li>That InaraVest does not custody funds or provide regulated investment advice.</li><li>Prohibited use and account suspension.</li>
        </ul>
      </div>
    </section>
  );
}
