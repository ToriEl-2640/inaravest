import { ArrowRight, Gift } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <Gift className="w-6 h-6 text-emerald-600" />
              <span className="text-emerald-600 font-semibold">Investment Gifting Platform</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Celebrate Today.
              <span className="block text-emerald-600">Invest for Tomorrow.</span>
            </h1>

            <p className="text-xl text-gray-600 mb-8">
              Transform celebrations into wealth-building opportunities. Create registries,
              receive gifts, and grow your investments together.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/create-registry"
                className="inline-flex items-center justify-center px-8 py-4 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition"
              >
                Create Registry
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-emerald-600 text-emerald-600 font-semibold rounded-lg hover:bg-emerald-50 transition"
              >
                Explore Registries
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-16">
              <div>
                <p className="text-3xl font-bold text-gray-900">0</p>
                <p className="text-gray-600">Registries Created</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">0</p>
                <p className="text-gray-600">Invested</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">0</p>
                <p className="text-gray-600">Investors</p>
              </div>
            </div>
          </div>

          {/* Right Illustration */}
          <div className="bg-gradient-to-br from-emerald-100 to-blue-100 rounded-2xl p-12 flex items-center justify-center min-h-96">
            <div className="text-center">
              <Gift className="w-32 h-32 text-emerald-600 mx-auto mb-4 opacity-50" />
              <p className="text-gray-600 font-semibold">Visual Preview</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
