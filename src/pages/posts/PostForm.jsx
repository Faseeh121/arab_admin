import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Editor } from '@tinymce/tinymce-react';
import { postsAPI, categoriesAPI, tagsAPI, mediaAPI } from '../../services/api';
import { ArrowLeftIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import ImageEditor from '../../components/ImageEditor';

const PostForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showImageEditor, setShowImageEditor] = useState(false);
  const [selectedImageForEdit, setSelectedImageForEdit] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [tagFilter, setTagFilter] = useState('frequent'); // 'all', 'frequent', 'recent'
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    featuredImage: '',
    status: 'draft',
    publishedAt: '',
    categories: [],
    tags: [],
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    isFeatured: false,
    allowComments: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategoriesAndTags();
    if (isEditMode) {
      fetchPost();
    }
  }, [id]);

  const fetchCategoriesAndTags = async () => {
    try {
      const [categoriesRes, tagsRes] = await Promise.all([
        categoriesAPI.getAll(),
        tagsAPI.getAll()
      ]);
      setCategories(categoriesRes.data.categories);
      const fetchedTags = tagsRes.data.tags;
      setAllTags(fetchedTags);
      
      // Initially show top 10 frequently used tags
      filterTags(fetchedTags, 'frequent');
    } catch (error) {
      console.error('Error fetching categories/tags:', error);
    }
  };

  const filterTags = (tagsList, filterType) => {
    let filtered = [...tagsList];
    
    // Debug logging
    console.log('🏷️ Filter Tags Debug:', {
      filterType,
      totalTags: tagsList.length,
      sampleTags: tagsList.slice(0, 3).map(t => ({ name: t.name, postCount: t.postCount, createdAt: t.createdAt }))
    });
    
    switch (filterType) {
      case 'frequent':
        // Sort by post count (most used) and take top 10
        filtered = filtered
          .sort((a, b) => (b.postCount || 0) - (a.postCount || 0))
          .slice(0, 10);
        
        console.log('✅ Top 10 Most Used Tags:', filtered.map(t => ({ 
          name: t.name, 
          postCount: t.postCount 
        })));
        break;
      
      case 'recent':
        // Sort by creation date and take top 10
        filtered = filtered
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10);
        
        console.log('✅ Top 10 Recent Tags:', filtered.map(t => ({ 
          name: t.name, 
          createdAt: t.createdAt 
        })));
        break;
      
      case 'all':
      default:
        // Show all tags
        console.log('✅ Showing All Tags:', filtered.length);
        break;
    }
    
    setTags(filtered);
  };

  const handleTagFilterChange = (filterType) => {
    setTagFilter(filterType);
    filterTags(allTags, filterType);
  };

  const fetchPost = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getById(id);
      const post = response.data.post;

      setFormData({
        title: post.title || '',
        content: post.content || '',
        excerpt: post.excerpt || '',
        featuredImage: post.featuredImage || '',
        status: post.status || 'draft',
        publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString().split('T')[0] : '',
        categories: post.categories?.map(c => c.id) || [],
        tags: post.tags?.map(t => t.id) || [],
        metaTitle: post.metaTitle || '',
        metaDescription: post.metaDescription || '',
        metaKeywords: post.metaKeywords || '',
        isFeatured: post.isFeatured || false,
        allowComments: post.allowComments ?? true,
      });
    } catch (error) {
      console.error('Error fetching post:', error);
      setError('Failed to load post');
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

  const handleCategoryChange = (categoryId) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter(id => id !== categoryId)
        : [...prev.categories, categoryId]
    }));
  };

  const handleTagChange = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter(id => id !== tagId)
        : [...prev.tags, tagId]
    }));
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB');
      return;
    }

    // Show image editor with preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImageForEdit(event.target.result);
      setShowImageEditor(true);
    };
    reader.readAsDataURL(file);
  };

  const handleImageEditorSave = async (editedFile) => {
    try {
      setUploading(true);
      setUploadProgress(0);
      setError('');
      setShowImageEditor(false);

      const formDataUpload = new FormData();
      formDataUpload.append('files', editedFile);

      const response = await mediaAPI.upload(formDataUpload, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(progress);
      });

      if (response.data.media && response.data.media.length > 0) {
        const uploadedMedia = response.data.media[0];
        const apiUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
        const imageUrl = `${apiUrl}/${uploadedMedia.path}`;
        
        // Auto-populate the featured image field
        setFormData(prev => ({
          ...prev,
          featuredImage: imageUrl
        }));
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError(error.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setSelectedImageForEdit(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleImageEditorCancel = () => {
    setShowImageEditor(false);
    setSelectedImageForEdit(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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
        publishedAt: status === 'published' && !formData.publishedAt 
          ? new Date().toISOString() 
          : formData.publishedAt
      };

      if (isEditMode) {
        await postsAPI.update(id, submitData);
        alert('Post updated successfully!');
      } else {
        await postsAPI.create(submitData);
        alert('Post created successfully!');
      }

      navigate('/posts');
    } catch (error) {
      console.error('Error saving post:', error);
      setError(error.response?.data?.message || 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading post...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/posts')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Posts
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditMode ? 'Edit Post' : 'Create New Post'}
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
              placeholder="Enter post title..."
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
                content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
                entity_encoding: 'raw',
                encoding: 'xml',
                verify_html: false,
                cleanup: false,
                convert_urls: false
              }}
            />
            <p className="mt-2 text-sm text-gray-500">
              Note: Get your free TinyMCE API key from <a href="https://www.tiny.cloud/" target="_blank" className="text-primary-600 hover:underline">tiny.cloud</a>
            </p>
          </div>

          {/* Excerpt */}
          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Excerpt
            </label>
            <textarea
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              rows="3"
              className="input-field"
              placeholder="Short description of the post..."
            />
            <p className="mt-2 text-sm text-gray-500">
              Optional. Leave empty to auto-generate from content.
            </p>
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
                  placeholder="SEO title (leave empty to use post title)"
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meta Keywords
                </label>
                <input
                  type="text"
                  name="metaKeywords"
                  value={formData.metaKeywords}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="keyword1, keyword2, keyword3"
                />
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
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>

              {formData.status === 'scheduled' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Publish Date
                  </label>
                  <input
                    type="date"
                    name="publishedAt"
                    value={formData.publishedAt}
                    onChange={handleChange}
                    className="input-field"
                  />
                </div>
              )}

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-700">
                  Featured Post
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="allowComments"
                  checked={formData.allowComments}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-700">
                  Allow Comments
                </label>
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

          {/* Featured Image */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Featured Image</h3>
            
            <div className="space-y-3">
              {/* Image URL Input */}
              <div>
                <input
                  type="text"
                  name="featuredImage"
                  value={formData.featuredImage}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Image URL"
                />
              </div>

              {/* Upload Button */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex-1 btn-secondary flex items-center justify-center gap-2"
                >
                  <ArrowUpTrayIcon className="w-5 h-5" />
                  {uploading ? `Uploading... ${uploadProgress}%` : 'Upload Image'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Upload Progress Bar */}
              {uploading && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              <p className="text-sm text-gray-500">
                Enter image URL or click Upload to select from your computer
              </p>
            </div>

            {formData.featuredImage && (
              <div className="mt-4">
                <img
                  src={formData.featuredImage}
                  alt="Featured"
                  className="w-full h-48 object-cover rounded"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=Invalid+Image';
                  }}
                />
              </div>
            )}
          </div>

          {/* Categories */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Categories</h3>
            
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {categories.length === 0 ? (
                <p className="text-sm text-gray-500">No categories available</p>
              ) : (
                categories.map(category => (
                  <div key={category.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.categories.includes(category.id)}
                      onChange={() => handleCategoryChange(category.id)}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-700">
                      {category.name}
                    </label>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Tags */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Tags</h3>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => handleTagFilterChange('frequent')}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    tagFilter === 'frequent'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title="Most Used Tags"
                >
                  Top 10
                </button>
                <button
                  type="button"
                  onClick={() => handleTagFilterChange('recent')}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    tagFilter === 'recent'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title="Recently Added Tags"
                >
                  Recent
                </button>
                <button
                  type="button"
                  onClick={() => handleTagFilterChange('all')}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    tagFilter === 'all'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  title="All Tags"
                >
                  All
                </button>
              </div>
            </div>
            
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {tags.length === 0 ? (
                <p className="text-sm text-gray-500">No tags available</p>
              ) : (
                <>
                  {tags.map(tag => (
                    <div key={tag.id} className="flex items-center justify-between group">
                      <div className="flex items-center flex-1">
                        <input
                          type="checkbox"
                          checked={formData.tags.includes(tag.id)}
                          onChange={() => handleTagChange(tag.id)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                          id={`tag-${tag.id}`}
                        />
                        <label 
                          htmlFor={`tag-${tag.id}`}
                          className="ml-2 block text-sm text-gray-700 cursor-pointer"
                        >
                          {tag.name}
                        </label>
                      </div>
                      {tag.postCount !== undefined && (
                        <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          {tag.postCount} posts
                        </span>
                      )}
                    </div>
                  ))}
                  {tagFilter !== 'all' && allTags.length > tags.length && (
                    <button
                      type="button"
                      onClick={() => handleTagFilterChange('all')}
                      className="w-full text-sm text-primary-600 hover:text-primary-700 py-2 text-center border-t border-gray-200 mt-2"
                    >
                      View all {allTags.length} tags
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Image Editor Modal */}
      {showImageEditor && selectedImageForEdit && (
        <ImageEditor
          imageUrl={selectedImageForEdit}
          onSave={handleImageEditorSave}
          onCancel={handleImageEditorCancel}
        />
      )}
    </div>
  );
};

export default PostForm;