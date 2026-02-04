import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  DocumentTextIcon,
  DocumentIcon,
  UsersIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
    totalPages: 0,
  });
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      // Fetch posts stats
      const postsResponse = await axios.get(`${API_URL}/admin/posts/stats`, config);
      const statsData = postsResponse.data.stats;

      // Fetch recent posts
      const recentResponse = await axios.get(`${API_URL}/admin/posts?limit=5`, config);
      const recentPosts = recentResponse.data.posts || [];

      // Fetch pages count
      const pagesResponse = await axios.get(`${API_URL}/admin/pages`, config);
      const pagesCount = pagesResponse.data.count || 0;

      setStats({
        totalPosts: statsData.totalPosts || 0,
        publishedPosts: statsData.publishedPosts || 0,
        draftPosts: statsData.draftPosts || 0,
        totalPages: pagesCount,
      });

      setRecentPosts(recentPosts);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      name: 'Total Posts',
      value: stats.totalPosts,
      icon: DocumentTextIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'Published',
      value: stats.publishedPosts,
      icon: EyeIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Drafts',
      value: stats.draftPosts,
      icon: DocumentTextIcon,
      color: 'bg-yellow-500',
    },
    {
      name: 'Pages',
      value: stats.totalPages,
      icon: DocumentIcon,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome back, {user?.name}! 👋</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Posts</h2>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          ) : recentPosts.length > 0 ? (
            <div className="space-y-4">
              {recentPosts.map((post) => (
                <div key={post.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <h3 className="font-medium text-gray-900">{post.title}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(post.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                    post.status === 'published' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No posts yet</p>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/posts/create" className="w-full btn-primary text-left block">
              ✏️ Create New Post
            </Link>
            <Link to="/pages/create" className="w-full btn-secondary text-left block">
              📄 Create New Page
            </Link>
            <Link to="/categories" className="w-full btn-secondary text-left block">
              📁 Manage Categories
            </Link>
            <Link to="/tags" className="w-full btn-secondary text-left block">
              🏷️ Manage Tags
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;