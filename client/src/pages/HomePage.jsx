import Hero from '../components/Hero';
import Footer from '../components/Footer';

const steps = [
  { num: '1', title: 'Create Registry', desc: 'Choose occasion, set goal, select investment type' },
  { num: '2', title: 'Share Link', desc: 'Send shareable link to friends and family' },
  { num: '3', title: 'Receive Gifts', desc: 'Friends contribute via Solana Pay' },
  { num: '4', title: 'Invest & Grow', desc: 'Funds automatically invested in your choice' },
];

const occasions = ['Wedding', 'Graduation', 'Baby Arrival', 'Business Launch', 'Birthday'];

export default function HomePage() {
  return (
    <div>
      <Hero />

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step) => (
              <div key={step.num} className="text-center">
                <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {step.num}
                </div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-gray-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Occasions */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-center mb-16">Occasions</h2>

          <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
            {occasions.map((occasion) => (
              <div key={occasion} className="p-6 bg-white rounded-lg hover:shadow-lg transition text-center font-semibold text-gray-900">
                {occasion}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
