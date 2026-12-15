import RegistryCard from '../components/RegistryCard';
import Footer from '../components/Footer';

// Sample data for demonstration. Replace with a Supabase query once registries are stored.
const sampleRegistries = [
  {
    id: '1',
    title: 'Tunde & Toyin Wedding',
    description: 'Help us invest for our future together',
    goal_amount: 500000,
    current_amount: 250000,
    investment_type: 'stocks',
    occasion: 'wedding',
    contributors: 15,
  },
  {
    id: '2',
    title: 'Chioma Graduation Fund',
    description: 'First-class degree investment',
    goal_amount: 200000,
    current_amount: 180000,
    investment_type: 'savings',
    occasion: 'graduation',
    contributors: 8,
  },
  {
    id: '3',
    title: 'Baby Arrival - Tech Fund',
    description: 'Building tech skills for our baby',
    goal_amount: 150000,
    current_amount: 45000,
    investment_type: 'crypto',
    occasion: 'baby',
    contributors: 22,
  },
];

export default function ExplorePage() {
  return (
    <div>
      <div className="bg-gradient-to-r from-emerald-600 to-blue-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold mb-4">Explore Registries</h1>
          <p className="text-xl opacity-90">Discover investment opportunities from celebrations across Nigeria</p>
        </div>
      </div>

      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sampleRegistries.map((registry) => (
              <RegistryCard key={registry.id} registry={registry} />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
