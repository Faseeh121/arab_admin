import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const SEOSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [sitemapPreview, setSitemapPreview] = useState('');
  const [robotsPreview, setRobotsPreview] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/seo/settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSettings(response.data.settings);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      alert('Failed to load SEO settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      
      const updates = {
        seo_sitemap_enabled: settings.sitemapEnabled,
        seo_robots_enabled: settings.robotsTxtEnabled,
        seo_schema_enabled: settings.schemaEnabled,
        seo_google_verification: settings.googleSiteVerification,
        seo_bing_verification: settings.bingSiteVerification,
        seo_google_analytics_id: settings.googleAnalyticsId,
        seo_facebook_pixel_id: settings.facebookPixelId,
      };

      const response = await axios.put(
        `${API_URL}/admin/seo/settings`,
        updates,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert('SEO settings saved successfully!');
        setSettings(response.data.settings);
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings: ' + error.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateSitemap = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/seo/sitemap/generate`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setSitemapPreview(response.data.sitemap);
        alert('Sitemap generated successfully!');
      }
    } catch (error) {
      console.error('Failed to generate sitemap:', error);
      alert('Failed to generate sitemap');
    }
  };

  const handleRegenerateSitemap = async () => {
    if (!confirm('Regenerate sitemap? This will clear the cache.')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/admin/seo/sitemap/regenerate`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert('Sitemap regenerated successfully!');
        handleGenerateSitemap();
      }
    } catch (error) {
      console.error('Failed to regenerate sitemap:', error);
      alert('Failed to regenerate sitemap');
    }
  };

  const handlePreviewRobots = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/seo/robots/preview`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setRobotsPreview(response.data.robotsTxt);
      }
    } catch (error) {
      console.error('Failed to preview robots.txt:', error);
      alert('Failed to preview robots.txt');
    }
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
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
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">SEO Settings</h1>
          <p className="text-gray-600 mt-2">Configure SEO, sitemap, and schema markup</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {['general', 'sitemap', 'robots', 'verification', 'analytics'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 border-b-2 font-medium capitalize ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold mb-4">General SEO Settings</h2>

          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-700">Enable Schema Markup</label>
              <p className="text-sm text-gray-500">Add structured data for search engines</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.schemaEnabled}
                onChange={(e) => updateSetting('schemaEnabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded p-4">
            <h3 className="font-semibold text-blue-800 mb-2">ℹ️ Schema Markup Info</h3>
            <p className="text-sm text-blue-700 mb-2">
              Schema markup helps search engines understand your content better and can improve your search appearance with rich results.
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm text-blue-700">
              <li>Article schema for blog posts</li>
              <li>Organization schema for site identity</li>
              <li>Breadcrumb schema for navigation</li>
              <li>WebSite schema for search integration</li>
            </ul>
          </div>
        </div>
      )}

      {/* Sitemap Tab */}
      {activeTab === 'sitemap' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">XML Sitemap</h2>
            <div className="flex gap-2">
              <button
                onClick={handleGenerateSitemap}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
              >
                Generate Sitemap
              </button>
              <button
                onClick={handleRegenerateSitemap}
                className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition"
              >
                Regenerate
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-700">Enable Sitemap</label>
              <p className="text-sm text-gray-500">Generate and serve sitemap.xml</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.sitemapEnabled}
                onChange={(e) => updateSetting('sitemapEnabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-2">Sitemap URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={`${window.location.origin}/sitemap.xml`}
                readOnly
                className="flex-1 px-4 py-2 border rounded bg-gray-50"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/sitemap.xml`);
                  alert('Copied to clipboard!');
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Copy
              </button>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                View
              </a>
            </div>
          </div>

          {sitemapPreview && (
            <div>
              <label className="block font-medium text-gray-700 mb-2">Sitemap Preview</label>
              <textarea
                value={sitemapPreview}
                readOnly
                rows={10}
                className="w-full px-4 py-2 border rounded font-mono text-sm bg-gray-50"
              />
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded p-4">
            <h3 className="font-semibold text-blue-800 mb-2">📝 Submit to Search Engines</h3>
            <ul className="space-y-2 text-sm text-blue-700">
              <li>
                <strong>Google Search Console:</strong>{' '}
                <a
                  href="https://search.google.com/search-console"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-blue-900"
                >
                  Submit sitemap here
                </a>
              </li>
              <li>
                <strong>Bing Webmaster Tools:</strong>{' '}
                <a
                  href="https://www.bing.com/webmasters"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-blue-900"
                >
                  Submit sitemap here
                </a>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Robots.txt Tab */}
      {activeTab === 'robots' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Robots.txt</h2>
            <button
              onClick={handlePreviewRobots}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
            >
              Preview Robots.txt
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-700">Enable Robots.txt</label>
              <p className="text-sm text-gray-500">Control search engine crawling</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.robotsTxtEnabled}
                onChange={(e) => updateSetting('robotsTxtEnabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-2">Robots.txt URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={`${window.location.origin}/robots.txt`}
                readOnly
                className="flex-1 px-4 py-2 border rounded bg-gray-50"
              />
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                View
              </a>
            </div>
          </div>

          {robotsPreview && (
            <div>
              <label className="block font-medium text-gray-700 mb-2">Robots.txt Preview</label>
              <textarea
                value={robotsPreview}
                readOnly
                rows={10}
                className="w-full px-4 py-2 border rounded font-mono text-sm bg-gray-50"
              />
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
            <h3 className="font-semibold text-yellow-800 mb-2">⚠️ Default Configuration</h3>
            <p className="text-sm text-yellow-700 mb-2">
              The following paths are automatically disallowed:
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700">
              <li>/admin - Admin panel</li>
              <li>/api - API endpoints</li>
              <li>/login - Login page</li>
              <li>/search?* - Search results with parameters</li>
            </ul>
          </div>
        </div>
      )}

      {/* Verification Tab */}
      {activeTab === 'verification' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold mb-4">Site Verification</h2>

          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Google Search Console Verification Code
            </label>
            <input
              type="text"
              value={settings.googleSiteVerification || ''}
              onChange={(e) => updateSetting('googleSiteVerification', e.target.value)}
              placeholder="google1234567890abcdef.html or meta tag content"
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Get this from Google Search Console → Settings → Ownership verification
            </p>
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Bing Webmaster Tools Verification Code
            </label>
            <input
              type="text"
              value={settings.bingSiteVerification || ''}
              onChange={(e) => updateSetting('bingSiteVerification', e.target.value)}
              placeholder="123456789ABCDEF"
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Get this from Bing Webmaster Tools → Settings → Verify ownership
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded p-4">
            <h3 className="font-semibold text-blue-800 mb-2">📘 How to Verify</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-blue-700">
              <li>Sign up for Google Search Console or Bing Webmaster Tools</li>
              <li>Add your property (website URL)</li>
              <li>Choose "HTML tag" verification method</li>
              <li>Copy the verification code from the meta tag content attribute</li>
              <li>Paste it above and save settings</li>
              <li>Go back to the console and click "Verify"</li>
            </ol>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold mb-4">Analytics & Tracking</h2>

          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Google Analytics Measurement ID
            </label>
            <input
              type="text"
              value={settings.googleAnalyticsId || ''}
              onChange={(e) => updateSetting('googleAnalyticsId', e.target.value)}
              placeholder="G-XXXXXXXXXX or UA-XXXXXXXXX-X"
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Format: G-XXXXXXXXXX (GA4) or UA-XXXXXXXXX-X (Universal Analytics)
            </p>
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Facebook Pixel ID
            </label>
            <input
              type="text"
              value={settings.facebookPixelId || ''}
              onChange={(e) => updateSetting('facebookPixelId', e.target.value)}
              placeholder="1234567890123456"
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              15-digit Pixel ID from Facebook Events Manager
            </p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded p-4">
            <h3 className="font-semibold text-green-800 mb-2">✅ Automatic Integration</h3>
            <p className="text-sm text-green-700">
              Once you save these settings, the tracking scripts will be automatically added to your site. No manual code installation needed!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SEOSettings;