import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { newsletterAPI } from '../../services/api';

const NewsletterList = () => {
  const [newsletters, setNewsletters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchNewsletters();
  }, [page, statusFilter]);

  const fetchNewsletters = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (statusFilter !== 'all') params.status = statusFilter;

      const response = await newsletterAPI.getAll(params);

      setNewsletters(response.data.newsletters);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Failed to fetch newsletters:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this newsletter?')) return;

    try {
      await newsletterAPI.delete(id);
      fetchNewsletters();
    } catch (error) {
      alert('Failed to delete newsletter');
    }
  };

  const handleSend = async (id) => {
    if (!confirm('Are you sure you want to send this newsletter to all active subscribers? This action cannot be undone.')) return;

    try {
      const response = await newsletterAPI.send(id);
      
      alert(response.data.message);
      fetchNewsletters();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to send newsletter');
    }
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Newsletter Campaigns</h1>
        <Link
          to="/newsletter/create"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          + Create Newsletter
        </Link>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded shadow mb-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border rounded"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="scheduled">Scheduled</option>
          <option value="sent">Sent</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Subject</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Sent Count</th>
              <th className="px-4 py-3 text-left">Created</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {newsletters.map((newsletter) => (
              <tr key={newsletter.id} className="border-t">
                <td className="px-4 py-3 font-medium">{newsletter.subject}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 text-xs rounded ${
                    newsletter.status === 'sent' ? 'bg-green-100 text-green-800' :
                    newsletter.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {newsletter.status}
                  </span>
                </td>
                <td className="px-4 py-3">{newsletter.sent_count}</td>
                <td className="px-4 py-3">
                  {newsletter.created_at && newsletter.created_at !== 'Invalid Date' 
                    ? new Date(newsletter.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) 
                    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </td>
                <td className="px-4 py-3 space-x-2">
                  <Link
                    to={`/newsletter/edit/${newsletter.id}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Edit
                  </Link>
                  {newsletter.status !== 'sent' && (
                    <button
                      onClick={() => handleSend(newsletter.id)}
                      className="text-green-600 hover:text-green-800"
                    >
                      Send
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(newsletter.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-4 py-2">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default NewsletterList;
