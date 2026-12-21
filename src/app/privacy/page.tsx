export const metadata = { title: "Privacy Policy" };

export default function Page() {
  return (
    <section className="container-page max-w-3xl py-16">
      <p className="eyebrow">Draft</p>
      <h1 className="text-4xl font-semibold">Privacy Policy</h1>
      <p className="mt-4 rounded-xl border border-gold-500/40 bg-gold-300/20 p-4 text-sm text-charcoal-700">
        This is a draft outline for development. It has not been reviewed by a lawyer and must be replaced with
        reviewed text before launch.
      </p>
      <div className="mt-6 space-y-4 leading-relaxed text-charcoal-500">
        <p>Final wording will cover the topics below.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>What personal data we collect and why.</li><li>How data is stored, protected and retained.</li><li>Sharing with payment and financial partners.</li><li>Your rights under the Nigeria Data Protection Act.</li><li>How to contact us about your data.</li>
        </ul>
      </div>
    </section>
  );
}
