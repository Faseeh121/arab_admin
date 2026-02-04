import { Link, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  DocumentTextIcon,
  DocumentIcon,
  PhotoIcon,
  FolderIcon,
  TagIcon,
  Bars3Icon,
  Cog6ToothIcon,
  ArrowPathIcon,
  EnvelopeIcon,
  CogIcon,
  MagnifyingGlassIcon,
  RectangleStackIcon,
  LanguageIcon,
  GlobeAltIcon,
} from '@heroicons/react/24/outline';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: HomeIcon },
    { name: 'Posts', path: '/posts', icon: DocumentTextIcon },
    { name: 'Pages', path: '/pages', icon: DocumentIcon },
    { name: 'Media', path: '/media', icon: PhotoIcon },
    { name: 'Categories', path: '/categories', icon: FolderIcon },
    { name: 'Tags', path: '/tags', icon: TagIcon },
    { name: 'Menus', path: '/menus', icon: Bars3Icon },
    { name: 'Newsletter', path: '/newsletter', icon: EnvelopeIcon },
    { name: 'Settings', path: '/settings', icon: Cog6ToothIcon },
    { name: 'SEO Settings', path: '/seo/settings', icon: MagnifyingGlassIcon },
    { name: 'Migration', path: '/migration', icon: ArrowPathIcon },
    { name: 'Cache', path: '/cache', icon: CogIcon },
    { name: 'Ads', path: '/ads/settings', icon: RectangleStackIcon },
    { name: 'Translations', path: '/translations', icon: LanguageIcon },
    { name: 'Languages', path: '/languages', icon: GlobeAltIcon },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          w-64 bg-gray-900 text-white
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-800">
            <h1 className="text-xl font-bold">CMS Admin</h1>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 overflow-y-auto">
            <ul className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`
                        flex items-center px-4 py-3 rounded-lg transition-colors
                        ${isActive(item.path)
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                        }
                      `}
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;