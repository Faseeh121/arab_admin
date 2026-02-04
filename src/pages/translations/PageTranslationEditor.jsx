import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeftIcon, 
  LanguageIcon, 
  SparklesIcon,
  CheckCircleIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';
import { Editor } from '@tinymce/tinymce-react';
import { pagesAPI, translationAPI, languageAPI } from '../../services/api';

const PageTranslationEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [page, setPage] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [translations, setTranslations] = useState([]);
  const [selectedLang, setSelectedLang] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    meta_title: '',
    meta_description: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autoTranslating, setAutoTranslating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    if (selectedLang) {
      loadTranslation(selectedLang);
    }
  }, [selectedLang]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch page, languages, and translations in parallel
      const [pageRes, langsRes, transRes] = await Promise.all([
        pagesAPI.getById(id),
        languageAPI.getAll(),
        translationAPI.getPageTranslations(id),
      ]);

      // Handle different response structures
      setPage(pageRes.data.page || pageRes.data.data);
      
      // Filter out default language
      const languages = langsRes.data.data || langsRes.data.languages || [];
      const nonDefaultLangs = languages.filter(lang => 
        !lang.is_default && lang.is_active
      );
      setLanguages(nonDefaultLangs);
      
      const translations = transRes.data.data?.translations || transRes.data.translations || [];
      setTranslations(translations);

      // Auto-select first language without translation
      const firstMissing = translations.find(t => !t.has_translation);
      if (firstMissing && !selectedLang) {
        setSelectedLang(firstMissing.language.code);
      } else if (!selectedLang && nonDefaultLangs.length > 0) {
        setSelectedLang(nonDefaultLangs[0].code);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setError('Failed to load page data');
    } finally {
      setLoading(false);
    }
  };

  const loadTranslation = (langCode) => {
    const translation = translations.find(t => t.language.code === langCode);
    
    if (translation?.translation) {
      // Load existing translation
      setFormData({
        title: translation.translation.title || '',
        slug: translation.translation.slug || '',
        content: translation.translation.content || '',
        meta_title: translation.translation.meta_title || '',
        meta_description: translation.translation.meta_description || '',
      });
    } else {
      // Clear form for new translation
      setFormData({
        title: '',
        slug: '',
        content: '',
        meta_title: '',
        meta_description: '',
      });
    }
  };

  const handleAutoTranslate = async () => {
    if (!selectedLang) return;

    if (!confirm('Auto-translate this page? This may take a few moments.')) {
      return;
    }

    try {
      setAutoTranslating(true);
      setError('');
      
      const response = await translationAPI.autoTranslatePage(id, selectedLang);
      
      // Load the new translation
      const translation = response.data.data;
      setFormData({
        title: translation.title,
        slug: translation.slug,
        content: translation.content,
        meta_title: translation.meta_title,
        meta_description: translation.meta_description,
      });

      setSuccess('Page auto-translated successfully! Review and edit as needed.');
      
      // Refresh translations list
      fetchData();
    } catch (error) {
      setError(error.response?.data?.message || 'Auto-translation failed');
    } finally {
      setAutoTranslating(false);
    }
  };

  const handleSave = async () => {
    if (!selectedLang) return;

    if (!formData.title || !formData.content) {
      setError('Title and content are required');
      return;
    }

    try {
      setSaving(true);
      setError('');
      
      await translationAPI.savePageTranslation(id, selectedLang, {
        ...formData,
        translation_status: 'manual',
      });

      setSuccess('Translation saved successfully!');
      
      // Refresh translations list
      fetchData();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to save translation');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedLang) return;

    const translation = translations.find(t => t.language.code === selectedLang);
    if (!translation?.has_translation) {
      setError('No translation to delete');
      return;
    }

    if (!confirm('Are you sure you want to delete this translation?')) {
      return;
    }

    try {
      await translationAPI.deletePageTranslation(id, selectedLang);
      setSuccess('Translation deleted successfully');
      
      // Clear form and refresh
      setFormData({
        title: '',
        slug: '',
        content: '',
        meta_title: '',
        meta_description: '',
      });
      
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete translation');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          Page not found
        </div>
      </div>
    );
  }

  const currentTranslation = translations.find(t => t.language.code === selectedLang);
  const hasTranslation = currentTranslation?.has_translation;
  const isAutoTranslated = currentTranslation?.translation?.translation_status === 'auto';

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/pages')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Pages
        </button>

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Translate Page
            </h1>
            <p className="text-gray-600">
              Original: <span className="font-medium">{page.title}</span>
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleAutoTranslate}
              disabled={autoTranslating || !selectedLang}
              className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SparklesIcon className="w-5 h-5" />
              {autoTranslating ? 'Translating...' : 'Auto-Translate'}
            </button>
            
            {hasTranslation && (
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                <XMarkIcon className="w-5 h-5" />
                Delete
              </button>
            )}
            
            <button
              onClick={handleSave}
              disabled={saving || !selectedLang}
              className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircleIcon className="w-5 h-5" />
              {saving ? 'Saving...' : 'Save Translation'}
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Language Selector */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LanguageIcon className="w-6 h-6 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Target Language:</span>
          </div>

          <div className="flex gap-4 items-center">
            {languages.map((lang) => {
              const translation = translations.find(t => t.language.code === lang.code);
              const isSelected = selectedLang === lang.code;
              const hasTranslation = translation?.has_translation;

              return (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLang(lang.code)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isSelected
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>{lang.flag_emoji || '🌐'}</span>
                    <span>{lang.name}</span>
                    {hasTranslation && (
                      <CheckCircleIcon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-green-600'}`} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {isAutoTranslated && (
          <div className="mt-4 bg-purple-50 border border-purple-200 text-purple-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
            <SparklesIcon className="w-4 h-4" />
            This translation was generated automatically. Please review and edit as needed.
          </div>
        )}
      </div>

      {/* Translation Form */}
      {selectedLang && (
        <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder={page?.title || "Translated title"}
            />
            {page?.title && (
              <p className="mt-1 text-xs text-gray-500">Original: {page.title}</p>
            )}
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Slug
            </label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Auto-generated from title"
            />
            <p className="mt-1 text-xs text-gray-500">Leave empty to auto-generate</p>
          </div>

          {/* Content Editor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content *
            </label>
            <Editor
              apiKey="90dqeyb4gna22dxv450hb5j3kn22c8jkfc5gi755asuvjs7j"
              value={formData.content}
              onEditorChange={(content) => setFormData({ ...formData, content })}
              init={{
                height: 500,
                menubar: true,
                plugins: [
                  'advlist', 'autolink', 'lists', 'link', 'image', 'charmap',
                  'preview', 'anchor', 'searchreplace', 'visualblocks', 'code',
                  'fullscreen', 'insertdatetime', 'media', 'table', 'help', 'wordcount', 'directionality'
                ],
                toolbar: 'undo redo | blocks | bold italic forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | ltr rtl | removeformat | help',
                directionality: currentTranslation?.language.is_rtl ? 'rtl' : 'ltr',
              }}
            />
          </div>

          {/* SEO Fields */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">SEO Metadata</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meta Title
                </label>
                <input
                  type="text"
                  value={formData.meta_title}
                  onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="SEO title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meta Description
                </label>
                <textarea
                  value={formData.meta_description}
                  onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="SEO description"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {languages.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
          No additional languages configured. Add languages in Language Management to start translating.
        </div>
      )}
    </div>
  );
};

export default PageTranslationEditor;
