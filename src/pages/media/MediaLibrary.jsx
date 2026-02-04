import { useState, useEffect, useRef } from 'react';
import { mediaAPI } from '../../services/api';
import {
  PhotoIcon,
  ArrowUpTrayIcon,
  MagnifyingGlassIcon,
  TrashIcon,
  XMarkIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';

const MediaLibrary = () => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [selectedItem, setSelectedItem] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchMedia();
  }, [page, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (page === 1) {
        fetchMedia();
      } else {
        setPage(1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      const response = await mediaAPI.getAll({
        page,
        limit: 20,
        search,
        type: typeFilter
      });

      setMedia(response.data.media);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching media:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      uploadFiles(files);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      uploadFiles(files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const uploadFiles = async (files) => {
    try {
      setUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });

      await mediaAPI.upload(formData, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percentCompleted);
      });

      alert(`${files.length} file(s) uploaded successfully!`);
      fetchMedia();
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading files. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this file?')) return;

    try {
      await mediaAPI.delete(id);
      alert('File deleted successfully!');
      fetchMedia();
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting file');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedMedia.length === 0) {
      alert('Please select files to delete');
      return;
    }

    if (!confirm(`Are you sure you want to delete ${selectedMedia.length} file(s)?`)) return;

    try {
      await mediaAPI.bulkDelete(selectedMedia);
      alert(`${selectedMedia.length} file(s) deleted successfully!`);
      setSelectedMedia([]);
      fetchMedia();
    } catch (error) {
      console.error('Bulk delete error:', error);
      alert('Error deleting files');
    }
  };

  const toggleSelectMedia = (id) => {
    setSelectedMedia(prev =>
      prev.includes(id) ? prev.filter(mediaId => mediaId !== id) : [...prev, id]
    );
  };

  const selectAllMedia = () => {
    if (selectedMedia.length === media.length) {
      setSelectedMedia([]);
    } else {
      setSelectedMedia(media.map(m => m.id));
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getMediaUrl = (mediaItem) => {
    return `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}/${mediaItem.path}`;
  };

  const getThumbnailUrl = (mediaItem) => {
    if (mediaItem.thumbnailPath) {
      return `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}/${mediaItem.thumbnailPath}`;
    }
    return getMediaUrl(mediaItem);
  };

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    alert('URL copied to clipboard!');
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Media Library</h1>
          <p className="mt-1 text-gray-600">Manage your media files</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-primary flex items-center gap-2"
          disabled={uploading}
        >
          <ArrowUpTrayIcon className="w-5 h-5" />
          {uploading ? 'Uploading...' : 'Upload Files'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,.pdf,.doc,.docx,.txt"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Upload Progress */}
      {uploading && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Uploading files...</span>
            <span className="text-sm font-medium text-gray-700">{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Upload Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="card mb-6 border-2 border-dashed border-gray-300 hover:border-primary-500 transition-colors cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="text-center py-8">
          <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-600">
            <span className="font-medium text-primary-600">Click to upload</span> or drag and drop
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Images, videos, and documents up to 10MB
          </p>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative md:col-span-2">
            <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search files..."
              className="input-field pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Type Filter */}
          <select
            className="input-field"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="application">Documents</option>
          </select>

          {/* Bulk Actions */}
          <div className="flex gap-2">
            <button
              onClick={selectAllMedia}
              className="btn-secondary flex-1"
              disabled={media.length === 0}
            >
              {selectedMedia.length === media.length ? 'Deselect All' : 'Select All'}
            </button>
            {selectedMedia.length > 0 && (
          <button
            onClick={handleBulkDelete}
            className="btn-secondary text-red-600 hover:bg-red-50"
          >
            <TrashIcon className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  </div>

  {/* Media Grid */}
  {loading ? (
    <div className="text-center py-12">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      <p className="mt-4 text-gray-600">Loading media...</p>
    </div>
  ) : media.length === 0 ? (
    <div className="card text-center py-12">
      <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-2 text-sm font-medium text-gray-900">No media files</h3>
      <p className="mt-1 text-sm text-gray-500">
        {search || typeFilter ? 'Try adjusting your filters' : 'Get started by uploading files'}
      </p>
    </div>
  ) : (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {media.map((item) => (
          <div
            key={item.id}
            className={`relative group card p-2 cursor-pointer transition-all ${
              selectedMedia.includes(item.id) ? 'ring-2 ring-primary-500' : ''
            }`}
            onClick={() => setSelectedItem(item)}
          >
            {/* Checkbox */}
            <div
              className="absolute top-3 left-3 z-10"
              onClick={(e) => {
                e.stopPropagation();
                toggleSelectMedia(item.id);
              }}
            >
              <div
                className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                  selectedMedia.includes(item.id)
                    ? 'bg-primary-600 border-primary-600'
                    : 'bg-white border-gray-300'
                }`}
              >
                {selectedMedia.includes(item.id) && (
                  <CheckIcon className="w-4 h-4 text-white" />
                )}
              </div>
            </div>

            {/* Media Thumbnail */}
            <div className="aspect-square bg-gray-100 rounded overflow-hidden mb-2">
              {item.mimeType.startsWith('image/') ? (
                <img
                  src={getThumbnailUrl(item)}
                  alt={item.originalFilename}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <PhotoIcon className="w-12 h-12 text-gray-400" />
                </div>
              )}
            </div>

            {/* Filename */}
            <p className="text-xs text-gray-700 truncate" title={item.originalFilename}>
              {item.originalFilename}
            </p>
            <p className="text-xs text-gray-500">{formatFileSize(item.size)}</p>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-700">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="btn-secondary disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </>
  )}

  {/* Media Details Modal */}
  {selectedItem && (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Media Details</h3>
            <button
              onClick={() => setSelectedItem(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Image Preview */}
            <div>
              {selectedItem.mimeType.startsWith('image/') ? (
                <img
                  src={getMediaUrl(selectedItem)}
                  alt={selectedItem.originalFilename}
                  className="w-full rounded-lg"
                />
              ) : (
                <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <PhotoIcon className="w-20 h-20 text-gray-400" />
                </div>
              )}
            </div>

            {/* Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Filename
                </label>
                <p className="text-sm text-gray-900">{selectedItem.originalFilename}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  File Type
                </label>
                <p className="text-sm text-gray-900">{selectedItem.mimeType}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  File Size
                </label>
                <p className="text-sm text-gray-900">{formatFileSize(selectedItem.size)}</p>
              </div>

              {selectedItem.width && selectedItem.height && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dimensions
                  </label>
                  <p className="text-sm text-gray-900">
                    {selectedItem.width} × {selectedItem.height} px
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Uploaded
                </label>
                <p className="text-sm text-gray-900">
                  {new Date(selectedItem.createdAt).toLocaleString()}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={getMediaUrl(selectedItem)}
                    readOnly
                    className="input-field text-sm flex-1"
                  />
                  <button
                    onClick={() => copyToClipboard(getMediaUrl(selectedItem))}
                    className="btn-secondary"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="pt-4 flex gap-2">
                <button
                  onClick={() => handleDelete(selectedItem.id)}
                  className="btn-secondary text-red-600 hover:bg-red-50 flex-1"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )}
</div>
);
};

export default MediaLibrary;