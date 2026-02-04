import { useState, useEffect } from 'react';
import { 
  SparklesIcon, 
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  FunnelIcon 
} from '@heroicons/react/24/outline';
import { postsAPI, translationAPI, languageAPI } from '../../services/api';

const BulkTranslation = () => {
  const [posts, setPosts] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [results, setResults] = useState(null);
  const [filters, setFilters] = useState({
    status: 'published',
    category: '',
    search: '',
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchData();
  }, [page, filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const [postsRes, langsRes] = await Promise.all([
        postsAPI.getAll({ 
          page, 
          limit: 20,
          ...filters 
        }),
        languageAPI.getAll(),
      ]);

      // Handle different response structures
      const postsData = postsRes.data.posts || postsRes.data.data?.posts || [];
      const pagesData = postsRes.data.totalPages || postsRes.data.data?.totalPages || 1;
      
      setPosts(postsData);
      setTotalPages(pagesData);
      
      // Handle language response
      const languagesData = langsRes.data.data || langsRes.data.languages || [];
      const nonDefaultLangs = languagesData.filter(lang => 
        !lang.is_default && lang.is_active
      );
      setLanguages(nonDefaultLangs);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePostSelection = (postId) => {
    setSelectedPosts(prev => 
      prev.includes(postId)
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    );
  };

  const toggleLanguageSelection = (langCode) => {
    setSelectedLanguages(prev => 
      prev.includes(langCode)
        ? prev.filter(code => code !== langCode)
        : [...prev, langCode]
    );
  };

  const selectAllPosts = () => {
    if (selectedPosts.length === posts.length) {
      setSelectedPosts([]);
    } else {
      setSelectedPosts(posts.map(p => p.id));
    }
  };

  const selectAllLanguages = () => {
    if (selectedLanguages.length === languages.length) {
      setSelectedLanguages([]);
    } else {
      setSelectedLanguages(languages.map(l => l.code));
    }
  };

  const handleBulkTranslate = async () => {
    if (selectedPosts.length === 0 || selectedLanguages.length === 0) {
      alert('Please select posts and languages');
      return;
    }

    const totalOperations = selectedPosts.length * selectedLanguages.length;
    
    if (!confirm(
      `This will translate ${selectedPosts.length} post(s) into ${selectedLanguages.length} language(s) ` +
      `(${totalOperations} total translations). This may take several minutes. Continue?`
    )) {
      return;
    }

    try {
      setTranslating(true);
      setProgress({ current: 0, total: totalOperations });
      setResults(null);

      const response = await translationAPI.bulkAutoTranslate(
        selectedPosts,
        selectedLanguages
      );

      setResults(response.data.data);
      
      // Clear selections
      setSelectedPosts([]);
      setSelectedLanguages([]);
      
      // Refresh posts list
      fetchData();
    } catch (error) {
      console.error('Bulk translation error:', error);
      alert('Bulk translation failed. Please try again.');
    } finally {
      setTranslating(false);
      setProgress({ current: 0, total: 0 });
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Bulk Translation
        </h1>
        <p className="text-gray-600">
          Translate multiple posts into multiple languages at once
        </p>
      </div>

      {/* Translation Progress */}
      {translating && (
        <div className="mb-6 bg-purple-50 border border-purple-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  Translating Posts...
                </p>
                <p className="text-sm text-gray-600">
                  {progress.current} of {progress.total} translations completed
                </p>
              </div>
            </div>
            <div className="text-2xl font-bold text-purple-600">
              {Math.round((progress.current / progress.total) * 100)}%
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Results Summary */}
      {results && (
        <div className="mb-6 bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Translation Results
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <CheckCircleIcon className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold text-green-900">
                    {results.success.length}
                  </p>
                  <p className="text-sm text-green-700">Successful Translations</p>
                </div>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <XCircleIcon className="w-8 h-8 text-red-600" />
                <div>
                  <p className="text-2xl font-bold text-red-900">
                    {results.failed.length}
                  </p>
                  <p className="text-sm text-red-700">Failed Translations</p>
                </div>
              </div>
            </div>
          </div>

          {results.failed.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Failed Translations:</p>
              <div className="bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                {results.failed.map((item, index) => (
                  <div key={index} className="text-sm text-gray-600 mb-1">
                    Post #{item.postId} → {item.langCode}: {item.reason}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Posts Selection */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Select Posts
                </h2>
                <p className="text-sm text-gray-600">
                  {selectedPosts.length} of {posts.length} selected
                </p>
              </div>
              <button
                onClick={selectAllPosts}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                {selectedPosts.length === posts.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            {/* Filters */}
            <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
              <div className="flex gap-3">
                <input
                  type="search"
                  placeholder="Search posts..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            {/* Posts List */}
            <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center text-gray-500">Loading posts...</div>
              ) : posts.length === 0 ? (
                <div className="p-8 text-center text-gray-500">No posts found</div>
              ) : (
                posts.map((post) => (
                  <label
                    key={post.id}
                    className="flex items-start gap-4 p-4 hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPosts.includes(post.id)}
                      onChange={() => togglePostSelection(post.id)}
                      className="mt-1 w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1">
                        {post.title}
                      </h3>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className={`px-2 py-0.5 rounded text-xs ${
                          post.status === 'published'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {post.status}
                        </span>
                        <span>{new Date(post.created_at).toLocaleDateString()}</span>
                        {post.categories?.length > 0 && (
                          <span>• {post.categories[0].name}</span>
                        )}
                      </div>
                    </div>
                  </label>
                ))
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-3 border-t border-gray-200 flex justify-between items-center">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 text-sm text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1 text-sm text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Languages & Actions */}
        <div className="space-y-6">
          {/* Language Selection */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Target Languages
                </h2>
                <p className="text-sm text-gray-600">
                  {selectedLanguages.length} of {languages.length} selected
                </p>
              </div>
              <button
                onClick={selectAllLanguages}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                {selectedLanguages.length === languages.length ? 'Deselect' : 'Select All'}
              </button>
            </div>

            <div className="p-4 space-y-2">
              {languages.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No languages configured
                </p>
              ) : (
                languages.map((lang) => (
                  <label
                    key={lang.code}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedLanguages.includes(lang.code)}
                      onChange={() => toggleLanguageSelection(lang.code)}
                      className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="text-2xl">{lang.flag_emoji || '🌐'}</span>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{lang.name}</p>
                      <p className="text-sm text-gray-500">{lang.native_name}</p>
                    </div>
                    {lang.is_rtl && (
                      <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-800 rounded">
                        RTL
                      </span>
                    )}
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Action Button */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="mb-4">
              <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p>Posts: <span className="font-medium">{selectedPosts.length}</span></p>
                <p>Languages: <span className="font-medium">{selectedLanguages.length}</span></p>
                <p>Total Translations: <span className="font-medium text-purple-600">
                  {selectedPosts.length * selectedLanguages.length}
                </span></p>
              </div>
            </div>

            <button
              onClick={handleBulkTranslate}
              disabled={translating || selectedPosts.length === 0 || selectedLanguages.length === 0}
              className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white px-4 py-3 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              <SparklesIcon className="w-5 h-5" />
              {translating ? 'Translating...' : 'Start Bulk Translation'}
            </button>

            <p className="mt-3 text-xs text-gray-500 text-center">
              This will auto-translate all selected posts. Manual translations will not be overwritten.
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-900 mb-2">
              💡 How it works
            </h4>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• Translations are done in batches</li>
              <li>• Manual translations are preserved</li>
              <li>• Failed translations can be retried</li>
              <li>• Results are shown after completion</li>
              <li>• You can edit translations afterwards</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkTranslation;