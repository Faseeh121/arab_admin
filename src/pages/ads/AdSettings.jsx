import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/ads/settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSettings(response.data.settings);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      alert('Failed to load ads settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/admin/ads/settings`,
        settings,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert('Settings saved successfully!');
        setSettings(response.data.settings);
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings: ' + error.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  const handleInitializePlacements = async () => {
    if (!confirm('This will reset placements to defaults. Continue?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/admin/ads/placements/initialize`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert('Default placements initialized!');
        fetchSettings();
      }
    } catch (error) {
      console.error('Failed to initialize placements:', error);
      alert('Failed to initialize placements');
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
          <h1 className="text-3xl font-bold text-gray-800">Ads Settings</h1>
          <p className="text-gray-600 mt-2">Configure ad providers and placements</p>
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
          {['general', 'adsense', 'gam', 'placements'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 border-b-2 font-medium capitalize ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'gam' ? 'Google Ad Manager' : tab}
            </button>
          ))}
        </nav>
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold mb-4">General Settings</h2>

          {/* Enable Ads */}
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-700">Enable Ads</label>
              <p className="text-sm text-gray-500">Turn on/off ads across the site</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings['ads.enabled']}
                onChange={(e) => updateSetting('ads.enabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {/* Provider Selection */}
          <div>
            <label className="block font-medium text-gray-700 mb-2">Ad Provider</label>
            <select
              value={settings['ads.provider']}
              onChange={(e) => updateSetting('ads.provider', e.target.value)}
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="none">None</option>
              <option value="adsense">Google AdSense</option>
              <option value="gam">Google Ad Manager (GPT)</option>
              <option value="custom">Custom HTML/JS</option>
            </select>
            <p className="text-sm text-gray-500 mt-1">Choose your ad serving platform</p>
          </div>

          {/* Consent Required */}
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-700">Require Consent</label>
              <p className="text-sm text-gray-500">Wait for user consent before loading ads (GDPR/CCPA)</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings['ads.consent.required']}
                onChange={(e) => updateSetting('ads.consent.required', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {/* Lazy Load */}
          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-700">Enable Lazy Loading</label>
              <p className="text-sm text-gray-500">Load ads only when they enter viewport</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings['ads.lazyload.enabled']}
                onChange={(e) => updateSetting('ads.lazyload.enabled', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {settings['ads.lazyload.enabled'] && (
            <div>
              <label className="block font-medium text-gray-700 mb-2">
                Lazy Load Threshold (pixels)
              </label>
              <input
                type="number"
                value={settings['ads.lazyload.threshold']}
                onChange={(e) => updateSetting('ads.lazyload.threshold', parseInt(e.target.value))}
                className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-sm text-gray-500 mt-1">
                Load ads when they're this many pixels from viewport
              </p>
            </div>
          )}
        </div>
      )}

      {/* AdSense Tab */}
      {activeTab === 'adsense' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold mb-4">Google AdSense Configuration</h2>

          <div>
            <label className="block font-medium text-gray-700 mb-2">
              AdSense Client ID *
            </label>
            <input
              type="text"
              value={settings['ads.adsense.clientId']}
              onChange={(e) => updateSetting('ads.adsense.clientId', e.target.value)}
              placeholder="ca-pub-xxxxxxxxxxxxxxxx"
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Find this in your AdSense account (e.g., ca-pub-1234567890123456)
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-700">Enable Auto Ads</label>
              <p className="text-sm text-gray-500">Let AdSense automatically place ads</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings['ads.adsense.autoAds']}
                onChange={(e) => updateSetting('ads.adsense.autoAds', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded p-4">
            <h3 className="font-semibold text-blue-800 mb-2">📘 Setup Instructions</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-blue-700">
              <li>Sign up for Google AdSense at adsense.google.com</li>
              <li>Get your publisher ID (starts with ca-pub-)</li>
              <li>Enter the ID above and save settings</li>
              <li>Add ad placements in the Placements tab</li>
            </ol>
          </div>
        </div>
      )}

      {/* GAM Tab */}
      {activeTab === 'gam' && (
        <div className="bg-white rounded-lg shadow p-6 space-y-6">
          <h2 className="text-xl font-semibold mb-4">Google Ad Manager (GPT) Configuration</h2>

          <div>
            <label className="block font-medium text-gray-700 mb-2">
              GAM Network Code *
            </label>
            <input
              type="text"
              value={settings['ads.gam.networkCode']}
              onChange={(e) => updateSetting('ads.gam.networkCode', e.target.value)}
              placeholder="12345678"
              className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Find this in your GAM account settings
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="font-medium text-gray-700">Enable Single Request</label>
              <p className="text-sm text-gray-500">Fetch all ad slots in one request (recommended)</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings['ads.gam.enableSingleRequest']}
                onChange={(e) => updateSetting('ads.gam.enableSingleRequest', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded p-4">
            <h3 className="font-semibold text-blue-800 mb-2">📘 Setup Instructions</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-blue-700">
              <li>Sign up for Google Ad Manager (admanager.google.com)</li>
              <li>Create ad units in your GAM dashboard</li>
              <li>Get your network code from GAM settings</li>
              <li>Configure ad unit paths in Placements tab</li>
            </ol>
          </div>
        </div>
      )}

      {/* Placements Tab */}
      {activeTab === 'placements' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Ad Placements</h2>
            <button
              onClick={handleInitializePlacements}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
            >
              Initialize Default Placements
            </button>
          </div>

          <p className="text-gray-600 mb-4">
            Configure where ads appear on your site. Each placement can be toggled on/off.
          </p>

          <div className="space-y-4">
            {settings['ads.placements']?.length > 0 ? (
              settings['ads.placements'].map((placement, index) => (
                <div key={index} className="border rounded p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">{placement.label}</h3>
                    <p className="text-sm text-gray-500">Key: {placement.key}</p>
                    <p className="text-sm text-gray-500">
                      Sizes: {placement.sizes?.map(s => s.join('x')).join(', ')}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={placement.enabled}
                      onChange={(e) => {
                        const updated = [...settings['ads.placements']];
                        updated[index].enabled = e.target.checked;
                        updateSetting('ads.placements', updated);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500">
                No placements configured. Click "Initialize Default Placements" to get started.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdSettings;