import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const CacheManagement = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/cache/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data.stats);
    } catch (error) {
      console.error('Failed to fetch cache stats:', error);
      alert('Failed to load cache statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleClearCache = async (type) => {
    if (!confirm(`Are you sure you want to clear ${type} cache?`)) {
      return;
    }

    try {
      setActionLoading(true);
      const token = localStorage.getItem('token');
      const endpoint = type === 'all' 
        ? '/admin/cache/clear-all'
        : `/admin/cache/clear-${type}`;
      
      const response = await axios.post(
        `${API_URL}${endpoint}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert(response.data.message);
        fetchStats(); // Refresh stats
      }
    } catch (error) {
      console.error('Failed to clear cache:', error);
      alert('Failed to clear cache: ' + error.response?.data?.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleWarmupCache = async () => {
    try {
      setActionLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/admin/cache/warmup`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert('Cache warmed up successfully!\n\n' + 
              `Featured Posts: ${response.data.cached.featuredPosts}\n` +
              `Latest Posts: ${response.data.cached.latestPosts}\n` +
              `Categories: ${response.data.cached.categories}\n` +
              `Tags: ${response.data.cached.tags}\n` +
              `Settings: ${response.data.cached.settings}`);
        fetchStats();
      }
    } catch (error) {
      console.error('Failed to warm up cache:', error);
      alert('Failed to warm up cache');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/dashboard')}
        className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
      >
        <ArrowLeftIcon className="w-5 h-5 mr-2" />
        <span>Back to Dashboard</span>
      </button>

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Cache Management</h1>
        <p className="text-gray-600 mt-2">Manage and monitor caching system</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Keys</h3>
          <p className="text-3xl font-bold text-blue-600">{stats?.totalKeys || 0}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Posts Cache</h3>
          <p className="text-3xl font-bold text-green-600">{stats?.keysByType?.posts || 0}</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Pages Cache</h3>
          <p className="text-3xl font-bold text-purple-600">{stats?.keysByType?.pages || 0}</p>
        </div>
      </div>

      {/* Cache by Type */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Cache Keys by Type</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(stats?.keysByType || {}).map(([key, value]) => (
            <div key={key} className="text-center p-4 bg-gray-50 rounded">
              <p className="text-sm text-gray-600 capitalize">{key}</p>
              <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Cache Actions</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Clear All Cache */}
          <button
            onClick={() => handleClearCache('all')}
            disabled={actionLoading}
            className="px-4 py-3 bg-red-600 text-white rounded hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            🗑️ Clear All Cache
          </button>

          {/* Clear Posts Cache */}
          <button
            onClick={() => handleClearCache('posts')}
            disabled={actionLoading}
            className="px-4 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50"
          >
            📝 Clear Posts Cache
          </button>

          {/* Clear Pages Cache */}
          <button
            onClick={() => handleClearCache('pages')}
            disabled={actionLoading}
            className="px-4 py-3 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50"
          >
            📄 Clear Pages Cache
          </button>

          {/* Clear Settings Cache */}
          <button
            onClick={() => handleClearCache('settings')}
            disabled={actionLoading}
            className="px-4 py-3 bg-purple-600 text-white rounded hover:bg-purple-700 transition disabled:opacity-50"
          >
            ⚙️ Clear Settings Cache
          </button>

          {/* Warm Up Cache */}
          <button
            onClick={handleWarmupCache}
            disabled={actionLoading}
            className="px-4 py-3 bg-orange-600 text-white rounded hover:bg-orange-700 transition disabled:opacity-50"
          >
            🔥 Warm Up Cache
          </button>

          {/* Refresh Stats */}
          <button
            onClick={fetchStats}
            disabled={actionLoading}
            className="px-4 py-3 bg-gray-600 text-white rounded hover:bg-gray-700 transition disabled:opacity-50"
          >
            🔄 Refresh Stats
          </button>
        </div>
      </div>

      {/* Cache Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-8">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">ℹ️ Cache Information</h3>
        <ul className="space-y-2 text-blue-700">
          <li>• <strong>Posts Cache:</strong> Cleared automatically when posts are created/updated/deleted</li>
          <li>• <strong>Pages Cache:</strong> Cleared automatically when pages are created/updated/deleted</li>
          <li>• <strong>Settings Cache:</strong> Cleared automatically when settings are updated</li>
          <li>• <strong>Warm Up:</strong> Pre-loads frequently accessed data into cache for better performance</li>
          <li>• <strong>TTL:</strong> Posts (10min), Pages (30min), Settings (1hr)</li>
        </ul>
      </div>
    </div>
  );
};

export default CacheManagement;