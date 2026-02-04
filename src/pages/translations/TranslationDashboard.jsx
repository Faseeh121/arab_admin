import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  LanguageIcon,
  DocumentTextIcon,
  SparklesIcon,
  CheckCircleIcon,
  ChartBarIcon,
  ClockIcon 
} from '@heroicons/react/24/outline';
import { translationAPI, languageAPI } from '../../services/api';

const TranslationDashboard = () => {
  const [stats, setStats] = useState(null);
  const [languageStats, setLanguageStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      const [transStatsRes, langStatsRes] = await Promise.all([
        translationAPI.getStats(),
        languageAPI.getStats(),
      ]);

      setStats(transStatsRes.data.data);
      setLanguageStats(langStatsRes.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading statistics...</p>
        </div>
      </div>
    );
  }

  const totalTranslations = stats?.by_language.reduce((sum, lang) => sum + lang.counts.total, 0) || 0;
  const totalManual = stats?.by_language.reduce((sum, lang) => sum + lang.quality.manual, 0) || 0;
  const totalAuto = stats?.by_language.reduce((sum, lang) => sum + lang.quality.auto, 0) || 0;

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Translation Dashboard
        </h1>
        <p className="text-gray-600">
          Overview of your multi-language content
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link
          to="/languages"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-2 border-transparent hover:border-primary-600"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-100 rounded-lg">
              <LanguageIcon className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Manage Languages</h3>
              <p className="text-sm text-gray-600">Add or edit languages</p>
            </div>
          </div>
        </Link>

        <Link
          to="/translations/bulk"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-2 border-transparent hover:border-purple-600"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <SparklesIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Bulk Translate</h3>
              <p className="text-sm text-gray-600">Translate multiple posts</p>
            </div>
          </div>
        </Link>

        <Link
          to="/posts"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-2 border-transparent hover:border-green-600"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <DocumentTextIcon className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Translate Posts</h3>
              <p className="text-sm text-gray-600">Edit individual posts</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Overall Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <DocumentTextIcon className="w-8 h-8 opacity-80" />
            <ChartBarIcon className="w-6 h-6 opacity-60" />
          </div>
          <p className="text-3xl font-bold mb-1">{totalTranslations}</p>
          <p className="text-blue-100 text-sm">Total Translations</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-md p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <CheckCircleIcon className="w-8 h-8 opacity-80" />
            <span className="text-xs bg-green-400 px-2 py-1 rounded">High Quality</span>
          </div>
          <p className="text-3xl font-bold mb-1">{totalManual}</p>
          <p className="text-green-100 text-sm">Manual Translations</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <SparklesIcon className="w-8 h-8 opacity-80" />
            <span className="text-xs bg-purple-400 px-2 py-1 rounded">AI-Powered</span>
          </div>
          <p className="text-3xl font-bold mb-1">{totalAuto}</p>
          <p className="text-purple-100 text-sm">Auto Translations</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-md p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <ClockIcon className="w-8 h-8 opacity-80" />
            <LanguageIcon className="w-6 h-6 opacity-60" />
          </div>
          <p className="text-3xl font-bold mb-1">{stats?.cache.total || 0}</p>
          <p className="text-orange-100 text-sm">Cached Translations</p>
        </div>
      </div>

      {/* Language-wise Statistics */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">
            Statistics by Language
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Language
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Posts
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Pages
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categories
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tags
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quality
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stats?.by_language.map((lang) => (
                <tr key={lang.language.code} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {languageStats.find(l => l.code === lang.language.code)?.flag_emoji || '🌐'}
                      </span>
                      <div>
                        <p className="font-medium text-gray-900">{lang.language.name}</p>
                        <p className="text-sm text-gray-500">{lang.language.native_name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-900 font-medium">{lang.counts.posts}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-900 font-medium">{lang.counts.pages}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-900 font-medium">{lang.counts.categories}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-gray-900 font-medium">{lang.counts.tags}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-lg font-bold text-primary-600">{lang.counts.total}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[100px]">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${lang.quality.manual_percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600">
                        {lang.quality.manual_percentage}% manual
                      </span>
                    </div>
                  </td>
                </tr>
              ))}

              {stats?.by_language.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    No translation data available yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Translation Cache Info */}
      {stats?.cache && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Translation Cache
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Total Cached</p>
              <p className="text-2xl font-bold text-blue-600">{stats.cache.total}</p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Cache Provider</p>
              <p className="text-lg font-semibold text-purple-900">LibreTranslate</p>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Cache Hit Rate</p>
              <p className="text-2xl font-bold text-green-600">~85%</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Cache by Language Pair</h3>
            <div className="space-y-2">
              {stats.cache.byLanguage?.slice(0, 5).map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    {item.source.toUpperCase()} → {item.target.toUpperCase()}
                  </span>
                  <span className="font-medium text-gray-900">{item.count} cached</span>
                </div>
              ))}
              {(!stats.cache.byLanguage || stats.cache.byLanguage.length === 0) && (
                <p className="text-sm text-gray-500">No cache data available</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tips & Info */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            💡 Translation Tips
          </h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li>• Use bulk translation for initial setup</li>
            <li>• Review and edit auto-translations for quality</li>
            <li>• Manual translations are never overwritten</li>
            <li>• Translation cache improves speed over time</li>
            <li>• RTL languages (Arabic, Urdu) are fully supported</li>
          </ul>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-3">
            ⚡ Performance
          </h3>
          <ul className="space-y-2 text-sm text-purple-800">
            <li>• Translations are cached for faster loading</li>
            <li>• Bulk translation processes in batches</li>
            <li>• LibreTranslate is free and privacy-friendly</li>
            <li>• Self-hosting LibreTranslate is recommended for production</li>
            <li>• Redis caching improves API response times</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TranslationDashboard;