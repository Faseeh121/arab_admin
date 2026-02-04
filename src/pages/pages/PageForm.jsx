import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Editor } from '@tinymce/tinymce-react';
import axios from 'axios';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const PageForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [parentPages, setParentPages] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    status: 'draft',
    template: 'default',
    parentId: '',
    order: 0,
    metaTitle: '',
    metaDescription: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTemplates();
    fetchParentPages();
    if (isEditMode) {
      fetchPage();
    }
  }, [id]);

  const fetchTemplates = async () => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${apiUrl}/admin/pages/templates`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTemplates(response.data.templates || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchParentPages = async () => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${apiUrl}/admin/pages/dropdown`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setParentPages(response.data.pages || []);
    } catch (error) {
      console.error('Error fetching parent pages:', error);
    }
  };

  const fetchPage = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${apiUrl}/admin/pages/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const page = response.data.page;

      setFormData({
        title: page.title || '',
        content: page.content || '',
        status: page.status || 'draft',
        template: page.template || 'default',
        parentId: page.parentId || '',
        order: page.order || 0,
        metaTitle: page.metaTitle || '',
        metaDescription: page.metaDescription || '',
      });
    } catch (error) {
      console.error('Error fetching page:', error);
      setError('Failed to load page');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleEditorChange = (content) => {
    setFormData(prev => ({ ...prev, content }));
  };

  const handleSubmit = async (status) => {
    try {
      setSaving(true);
      setError('');

      if (!formData.title.trim()) {
        setError('Title is required');
        return;
      }

      if (!formData.content.trim()) {
        setError('Content is required');
        return;
      }

      const submitData = {
        ...formData,
        status,
        parentId: formData.parentId || null,
      };

      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      if (isEditMode) {
        await axios.put(
          `${apiUrl}/admin/pages/${id}`,
          submitData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Page updated successfully!');
      } else {
        await axios.post(
          `${apiUrl}/admin/pages`,
          submitData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Page created successfully!');
      }

      navigate('/pages');
    } catch (error) {
      console.error('Error saving page:', error);
      setError(error.response?.data?.message || 'Failed to save page');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading page...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/pages')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Pages
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditMode ? 'Edit Page' : 'Create New Page'}
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="input-field text-xl font-semibold"
              placeholder="Enter page title..."
              required
            />
          </div>

          {/* Content Editor */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content *
            </label>
            <Editor
              apiKey="90dqeyb4gna22dxv450hb5j3kn22c8jkfc5gi755asuvjs7j"
              value={formData.content}
              onEditorChange={handleEditorChange}
              init={{
                height: 500,
                menubar: true,
                plugins: [
                  'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                  'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                  'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
                ],
                toolbar: 'undo redo | blocks | ' +
                  'bold italic forecolor | alignleft aligncenter ' +
                  'alignright alignjustify | bullist numlist outdent indent | ' +
                  'removeformat | help',
                content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }'
              }}
            />
          </div>

          {/* SEO Section */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">SEO Settings</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meta Title
                </label>
                <input
                  type="text"
                  name="metaTitle"
                  value={formData.metaTitle}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="SEO title (leave empty to use page title)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meta Description
                </label>
                <textarea
                  name="metaDescription"
                  value={formData.metaDescription}
                  onChange={handleChange}
                  rows="3"
                  className="input-field"
                  placeholder="SEO description (recommended 150-160 characters)"
                />
                <p className="mt-1 text-sm text-gray-500">
                  {formData.metaDescription.length} / 160 characters
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Publish */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Publish</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <button
                onClick={() => handleSubmit('published')}
                disabled={saving}
                className="w-full btn-primary disabled:opacity-50"
              >
                {saving ? 'Saving...' : isEditMode ? 'Update & Publish' : 'Publish'}
              </button>
              <button
                onClick={() => handleSubmit('draft')}
                disabled={saving}
                className="w-full btn-secondary disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save as Draft'}
              </button>
            </div>
          </div>

          {/* Page Settings */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Page Settings</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template
                </label>
                <select
                  name="template"
                  value={formData.template}
                  onChange={handleChange}
                  className="input-field"
                >
                  {templates.map(template => (
                    <option key={template.value} value={template.value}>
                      {template.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Choose a template for this page
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Parent Page
                </label>
                <select
                  name="parentId"
                  value={formData.parentId}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">None (Top Level)</option>
                  {parentPages
                    .filter(p => p.id !== parseInt(id)) // Don't show current page
                    .map(page => (
                      <option key={page.id} value={page.id}>
                        {page.title}
                      </option>
                    ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Set a parent to create page hierarchy
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Order
                </label>
                <input
                  type="number"
                  name="order"
                  value={formData.order}
                  onChange={handleChange}
                  className="input-field"
                  min="0"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Lower numbers appear first
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageForm;