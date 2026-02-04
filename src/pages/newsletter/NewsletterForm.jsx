import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { newsletterAPI } from '../../services/api';
import { Editor } from '@tinymce/tinymce-react';

const NewsletterForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const editorRef = useRef(null);
  const [formData, setFormData] = useState({
    subject: '',
    content: '',
    scheduled_at: '',
  });

  useEffect(() => {
    if (id) {
      fetchNewsletter();
    }
  }, [id]);

  const fetchNewsletter = async () => {
    try {
      const response = await newsletterAPI.getById(id);
      
      const newsletter = response.data.newsletter;
      setFormData({
        subject: newsletter.subject,
        content: newsletter.content,
        scheduled_at: newsletter.scheduled_at ? newsletter.scheduled_at.slice(0, 16) : '',
      });
    } catch (error) {
      console.error('Failed to fetch newsletter:', error);
      alert('Failed to load newsletter');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.subject || !formData.content) {
      alert('Subject and content are required');
      return;
    }

    try {
      setLoading(true);
      
      const payload = {
        subject: formData.subject,
        content: formData.content,
        scheduled_at: formData.scheduled_at || null,
      };

      if (id) {
        await newsletterAPI.update(id, payload);
        alert('Newsletter updated successfully');
      } else {
        await newsletterAPI.create(payload);
        alert('Newsletter created successfully');
      }
      
      navigate('/newsletter');
    } catch (error) {
      console.error('Save error:', error);
      alert(error.response?.data?.message || 'Failed to save newsletter');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">
          {id ? 'Edit Newsletter' : 'Create Newsletter'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded shadow p-6">
        {/* Subject */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Subject <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter newsletter subject..."
            required
          />
        </div>

        {/* Content */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Content <span className="text-red-500">*</span>
          </label>
          <Editor
            apiKey="90dqeyb4gna22dxv450hb5j3kn22c8jkfc5gi755asuvjs7j"
            onInit={(evt, editor) => editorRef.current = editor}
            value={formData.content}
            onEditorChange={(content) => setFormData({ ...formData, content })}
            init={{
              height: 400,
              menubar: false,
              plugins: [
                'advlist', 'autolink', 'lists', 'link', 'image', 'charmap',
                'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                'insertdatetime', 'media', 'table', 'preview', 'help', 'wordcount'
              ],
              toolbar: 'undo redo | blocks | ' +
                'bold italic forecolor | alignleft aligncenter ' +
                'alignright alignjustify | bullist numlist outdent indent | ' +
                'removeformat | help',
              content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }'
            }}
          />
        </div>

        {/* Schedule */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">
            Schedule For (Optional)
          </label>
          <input
            type="datetime-local"
            value={formData.scheduled_at}
            onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
            className="px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-sm text-gray-600 mt-1">
            Leave empty to save as draft. Set a future date to schedule.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : id ? 'Update Newsletter' : 'Create Newsletter'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/newsletter')}
            className="px-6 py-2 border rounded hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewsletterForm;
