import { useState } from 'react';
import { ArrowUpTrayIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';
import axios from 'axios';

const WordPressMigration = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.name.endsWith('.xml')) {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Please select a valid WordPress XML export file');
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    try {
      setUploading(true);
      setProgress(0);
      setError('');
      setResult(null);

      const formData = new FormData();
      formData.append('xmlFile', file);

      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.post(
        `${apiUrl}/admin/migration/wordpress`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
          }
        }
      );

      setResult(response.data);
      alert('Migration completed successfully!');
    } catch (error) {
      console.error('Migration error:', error);
      setError(error.response?.data?.message || 'Migration failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">WordPress Migration</h1>
        <p className="mt-2 text-gray-600">
          Import your WordPress content including posts, pages, categories, tags, and media
        </p>
      </div>

      {/* Instructions */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold mb-4">📋 Instructions</h2>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Login to your WordPress admin panel</li>
          <li>Go to <strong>Tools → Export</strong></li>
          <li>Select <strong>"All content"</strong></li>
          <li>Click <strong>"Download Export File"</strong></li>
          <li>Upload the XML file below</li>
        </ol>
      </div>

      {/* Upload Section */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold mb-4">📤 Upload WordPress Export File</h2>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          
          <input
            type="file"
            accept=".xml"
            onChange={handleFileSelect}
            className="hidden"
            id="xml-file-input"
          />
          
          <label
            htmlFor="xml-file-input"
            className="btn-primary inline-block cursor-pointer"
          >
            Select XML File
          </label>

          {file && (
            <div className="mt-4">
              <p className="text-sm text-gray-600">Selected file:</p>
              <p className="text-sm font-medium text-gray-900">{file.name}</p>
              <p className="text-xs text-gray-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          )}
        </div>

        {file && !uploading && (
          <button
            onClick={handleUpload}
            className="btn-primary w-full mt-4"
          >
            Start Migration
          </button>
        )}

        {/* Progress Bar */}
        {uploading && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Uploading and processing...
              </span>
              <span className="text-sm font-medium text-gray-700">{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-primary-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-600 mt-2">
              This may take several minutes depending on the size of your content...
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start">
            <XCircleIcon className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Migration Results */}
      {result && result.success && (
        <div className="card">
          <div className="flex items-center mb-4">
            <CheckCircleIcon className="w-8 h-8 text-green-500 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Migration Completed!</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Users</p>
              <p className="text-2xl font-bold text-blue-600">
                {result.stats.users.imported}/{result.stats.users.total}
              </p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Categories</p>
              <p className="text-2xl font-bold text-green-600">
                {result.stats.categories.imported}/{result.stats.categories.total}
              </p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Tags</p>
              <p className="text-2xl font-bold text-purple-600">
                {result.stats.tags.imported}/{result.stats.tags.total}
              </p>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Posts</p>
              <p className="text-2xl font-bold text-orange-600">
                {result.stats.posts.imported}/{result.stats.posts.total}
              </p>
            </div>

            <div className="bg-pink-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Pages</p>
              <p className="text-2xl font-bold text-pink-600">
                {result.stats.pages.imported}/{result.stats.pages.total}
              </p>
            </div>

            <div className="bg-indigo-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Media</p>
              <p className="text-2xl font-bold text-indigo-600">
                {result.stats.media.imported}/{result.stats.media.total}
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-medium text-yellow-800 mb-2">⚠️ Next Steps:</h3>
            <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
              <li>Review imported posts and pages</li>
              <li>Check categories and tags</li>
              <li>Download and import media files separately if needed</li>
              <li>Update featured images</li>
              <li>Set up 301 redirects for old URLs</li>
              <li>Test all links and navigation</li>
            </ul>
          </div>
        </div>
      )}

      {/* Warning Section */}
      <div className="card mt-6 bg-yellow-50 border border-yellow-200">
        <h3 className="font-medium text-yellow-800 mb-2">⚠️ Important Notes:</h3>
        <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
          <li>This will import all content from your WordPress site</li>
          <li>Duplicate content will be skipped</li>
          <li>All imported users will have temporary passwords (ChangeMe123!)</li>
          <li>Media files need to be downloaded separately</li>
          <li>Make sure you have a backup of your WordPress site</li>
          <li>Large sites (1000+ posts) may take 10-15 minutes</li>
        </ul>
      </div>
    </div>
  );
};

export default WordPressMigration;