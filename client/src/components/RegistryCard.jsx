import { TrendingUp, Users, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RegistryCard({ registry }) {
  const progress = registry.goal_amount
    ? Math.min((registry.current_amount / registry.goal_amount) * 100, 100)
    : 0;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition">
      {/* Cover Image */}
      <div className="h-40 bg-gradient-to-br from-emerald-400 to-blue-400 flex items-center justify-center">
        <div className="text-center">
          <TrendingUp className="w-16 h-16 text-white mx-auto mb-2 opacity-80" />
          <p className="text-white font-semibold">{registry.investment_type}</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-2">{registry.title}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{registry.description}</p>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600">
              ₦{registry.current_amount?.toLocaleString()} / ₦{registry.goal_amount?.toLocaleString()}
            </span>
            <span className="text-sm font-semibold text-emerald-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-emerald-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Meta Info */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
          <div className="flex items-center space-x-1">
            <Users size={16} />
            <span>{registry.contributors || 0} contributors</span>
          </div>
          <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold capitalize">
            {registry.occasion}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Link
            to={`/registry/${registry.id}`}
            className="flex-1 bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition text-center font-semibold"
          >
            View
          </Link>
          <button
            type="button"
            aria-label="Share registry"
            className="flex-1 border-2 border-emerald-600 text-emerald-600 py-2 rounded-lg hover:bg-emerald-50 transition flex items-center justify-center"
          >
            <Share2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
