import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  GlobeAltIcon,
  PhotoIcon,
  EnvelopeIcon,
  ShareIcon,
  ChartBarIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

const SiteSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [settings, setSettings] = useState({
    // General
    site_title: '',
    site_tagline: '',
    site_description: '',
    logo_url: '',
    favicon_url: '',
    
    // Contact
    contact_email: '',
    contact_phone: '',
    contact_address: '',
    
    // Social
    social_facebook: '',
    social_twitter: '',
    social_instagram: '',
    social_linkedin: '',
    social_youtube: '',
    
    // SMTP
    smtp_host: '',
    smtp_port: '587',
    smtp_user: '',
    smtp_password: '',
    smtp_from_email: '',
    smtp_from_name: '',
    
    // Analytics
    ga_id: '',
    gtm_id: '',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${apiUrl}/admin/settings`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Merge fetched settings with defaults
      setSettings(prev => ({
        ...prev,
        ...response.data.settings
      }));
    } catch (error) {
      console.error('Error fetching settings:', error);
      // If no settings exist, try to initialize them
      if (error.response?.status === 404 || error.response?.data?.count === 0) {
        await initializeSettings();
      }
    } finally {
      setLoading(false);
    }
  };

  const initializeSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      await axios.post(
        `${apiUrl}/admin/settings/initialize`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Fetch settings again after initialization
      fetchSettings();
    } catch (error) {
      console.error('Error initializing settings:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      await axios.put(
        `${apiUrl}/admin/settings`,
        settings,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Settings saved successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setError(error.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Site Settings</h1>
        <p className="mt-2 text-gray-600">Configure your website settings</p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
          <CheckCircleIcon className="w-5 h-5 text-green-600 mr-3" />
          <span className="text-green-800">{success}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* General Settings */}
          <div className="card">
            <div className="flex items-center mb-4">
              <GlobeAltIcon className="w-6 h-6 text-primary-600 mr-3" />
              <h2 className="text-xl font-semibold">General</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site Title
                </label>
                <input
                  type="text"
                  name="site_title"
                  value={settings.site_title}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="My Awesome Website"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site Tagline
                </label>
                <input
                  type="text"
                  name="site_tagline"
                  value={settings.site_tagline}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Just another CMS site"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site Description
                </label>
                <textarea
                  name="site_description"
                  value={settings.site_description}
                  onChange={handleChange}
                  rows="3"
                  className="input-field"
                  placeholder="A brief description of your website"
                />
              </div>
            </div>
          </div>

          {/* Logo & Favicon */}
          <div className="card">
            <div className="flex items-center mb-4">
              <PhotoIcon className="w-6 h-6 text-primary-600 mr-3" />
              <h2 className="text-xl font-semibold">Logo & Favicon</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Logo URL
                </label>
                <input
                  type="url"
                  name="logo_url"
                  value={settings.logo_url}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://example.com/logo.png"
                />
                {settings.logo_url && (
                  <div className="mt-2">
                    <img
                      src={settings.logo_url}
                      alt="Logo preview"
                      className="h-16 object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Or upload via Media Library and paste URL here
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Favicon URL
                </label>
                <input
                  type="url"
                  name="favicon_url"
                  value={settings.favicon_url}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://example.com/favicon.ico"
                />
                {settings.favicon_url && (
                  <div className="mt-2">
                    <img
                      src={settings.favicon_url}
                      alt="Favicon preview"
                      className="h-8 object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Recommended: 32x32px or 16x16px ICO/PNG file
                </p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="card">
            <div className="flex items-center mb-4">
              <EnvelopeIcon className="w-6 h-6 text-primary-600 mr-3" />
              <h2 className="text-xl font-semibold">Contact Information</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="contact_email"
                  value={settings.contact_email}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="info@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="contact_phone"
                  value={settings.contact_phone}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  name="contact_address"
                  value={settings.contact_address}
                  onChange={handleChange}
                  rows="3"
                  className="input-field"
                  placeholder="123 Main St, City, Country"
                />
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div className="card">
            <div className="flex items-center mb-4">
              <ShareIcon className="w-6 h-6 text-primary-600 mr-3" />
              <h2 className="text-xl font-semibold">Social Media</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook
                </label>
                <input
                  type="url"
                  name="social_facebook"
                  value={settings.social_facebook}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://facebook.com/yourpage"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Twitter
                </label>
                <input
                  type="url"
                  name="social_twitter"
                  value={settings.social_twitter}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://twitter.com/yourhandle"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram
                </label>
                <input
                  type="url"
                  name="social_instagram"
                  value={settings.social_instagram}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://instagram.com/yourprofile"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LinkedIn
                </label>
                <input
                  type="url"
                  name="social_linkedin"
                  value={settings.social_linkedin}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://linkedin.com/company/yourcompany"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  YouTube
                </label>
                <input
                  type="url"
                  name="social_youtube"
                  value={settings.social_youtube}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="https://youtube.com/@yourchannel"
                />
              </div>
            </div>
          </div>

          {/* SMTP Settings */}
          <div className="card">
            <div className="flex items-center mb-4">
              <EnvelopeIcon className="w-6 h-6 text-primary-600 mr-3" />
              <h2 className="text-xl font-semibold">SMTP Email Settings</h2>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Host
                  </label>
                  <input
                    type="text"
                    name="smtp_host"
                    value={settings.smtp_host}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="smtp.gmail.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Port
                  </label>
                  <input
                    type="number"
                    name="smtp_port"
                    value={settings.smtp_port}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="587"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  name="smtp_user"
                  value={settings.smtp_user}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="your-email@gmail.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="smtp_password"
                  value={settings.smtp_password}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="••••••••"
                />
                <p className="mt-1 text-xs text-gray-500">
                  For Gmail, use an App Password, not your regular password
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  From Email
                </label>
                <input
                  type="email"
                  name="smtp_from_email"
                  value={settings.smtp_from_email}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="noreply@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  From Name
                </label>
                <input
                  type="text"
                  name="smtp_from_name"
                  value={settings.smtp_from_name}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="My Website"
                />
              </div>
            </div>
          </div>

          {/* Analytics */}
          <div className="card">
            <div className="flex items-center mb-4">
              <ChartBarIcon className="w-6 h-6 text-primary-600 mr-3" />
              <h2 className="text-xl font-semibold">Analytics</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Analytics ID
                </label>
                <input
                  type="text"
                  name="ga_id"
                  value={settings.ga_id}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="G-XXXXXXXXXX or UA-XXXXXXXXX-X"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Find this in your Google Analytics account
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Tag Manager ID
                </label>
                <input
                  type="text"
                  name="gtm_id"
                  value={settings.gtm_id}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="GTM-XXXXXXX"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Optional. Find this in your Google Tag Manager account
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary px-8 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Info Card */}
      <div className="card mt-6 bg-blue-50 border border-blue-200">
        <h3 className="font-medium text-blue-900 mb-2">💡 Settings Guide</h3>
        <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
          <li>Upload images to Media Library and paste URLs in Logo/Favicon fields</li>
          <li>SMTP settings are required for password reset emails and notifications</li>
          <li>For Gmail SMTP, enable 2-factor auth and generate an App Password</li>
          <li>Social links will appear in your website footer (when frontend is built)</li>
          <li>Google Analytics will track visitors automatically on the frontend</li>
          <li>All changes are saved immediately and take effect on next page load</li>
        </ul>
      </div>
    </div>
  );
};

export default SiteSettings;