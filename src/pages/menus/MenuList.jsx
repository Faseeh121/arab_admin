import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  PencilIcon,
  TrashIcon,
  PlusIcon,
  Bars3Icon,
} from '@heroicons/react/24/outline';

const MenuList = () => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${apiUrl}/admin/menus`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMenus(response.data.menus || []);
    } catch (error) {
      console.error('Error fetching menus:', error);
      setError('Failed to load menus. Please try again.');
      setMenus([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Are you sure you want to delete menu "${name}"? This will delete all menu items.`)) return;

    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      await axios.delete(
        `${apiUrl}/admin/menus/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert('Menu deleted successfully!');
      fetchMenus();
    } catch (error) {
      console.error('Error deleting menu:', error);
      alert(error.response?.data?.message || 'Error deleting menu. Please try again.');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Menus</h1>
          <p className="mt-1 text-gray-600">Manage your navigation menus</p>
        </div>
        <Link
          to="/menus/create"
          className="btn-primary flex items-center gap-2 whitespace-nowrap"
        >
          <PlusIcon className="w-5 h-5" />
          Create Menu
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Menus Grid */}
      <div className="card">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600">Loading menus...</p>
          </div>
        ) : menus.length === 0 ? (
          <div className="text-center py-12">
            <Bars3Icon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No menus found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating your first menu
            </p>
            <Link to="/menus/create" className="btn-primary mt-4 inline-flex items-center gap-2">
              <PlusIcon className="w-5 h-5" />
              Create Your First Menu
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {menus.map((menu) => (
              <div
                key={menu.id}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{menu.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Location: <span className="font-medium">{menu.location}</span>
                    </p>
                  </div>
                  <Bars3Icon className="w-6 h-6 text-gray-400" />
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-600">
                    {menu.items?.length || 0} menu item{menu.items?.length !== 1 ? 's' : ''}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Link
                    to={`/menus/edit/${menu.id}`}
                    className="flex-1 btn-primary text-center text-sm"
                  >
                    <PencilIcon className="w-4 h-4 inline mr-2" />
                    Edit Menu
                  </Link>
                  <button
                    onClick={() => handleDelete(menu.id, menu.name)}
                    className="btn-secondary text-red-600 hover:bg-red-50"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Card */}
      <div className="card mt-6 bg-blue-50 border border-blue-200">
        <h3 className="font-medium text-blue-900 mb-2">💡 About Menus</h3>
        <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
          <li>Create menus for different locations (Header, Footer, Sidebar)</li>
          <li>Add posts, pages, categories, or custom links to menus</li>
          <li>Drag and drop to reorder menu items</li>
          <li>Create sub-menus by nesting items</li>
          <li>Each location can have only one menu assigned</li>
        </ul>
      </div>
    </div>
  );
};

export default MenuList;