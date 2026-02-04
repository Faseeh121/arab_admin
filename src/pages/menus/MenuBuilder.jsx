import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  Bars3Icon,
  ChevronRightIcon,
  ChevronDownIcon,
  ArrowRightIcon,
  ArrowUturnLeftIcon,
} from '@heroicons/react/24/outline';

// Sortable Menu Item Component
const SortableMenuItem = ({ item, onDelete, onUpdate, onIndent, onOutdent, depth = 0, canIndent, canOutdent }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: item.title,
    url: item.url || '',
    target: item.target || '_self',
    cssClass: item.cssClass || ''
  });

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleSave = () => {
    onUpdate(item.id, editData);
    setIsEditing(false);
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={`bg-white border border-gray-200 rounded-lg p-4 mb-2 ${
          isDragging ? 'shadow-lg' : ''
        }`}
        style={{ marginLeft: `${depth * 30}px` }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            {/* Drag Handle */}
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
            >
              <Bars3Icon className="w-5 h-5" />
            </button>

            {/* Expand/Collapse for items with children */}
            {item.children && item.children.length > 0 && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-gray-500"
              >
                {isExpanded ? (
                  <ChevronDownIcon className="w-4 h-4" />
                ) : (
                  <ChevronRightIcon className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Item Info */}
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editData.title}
                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                    className="input-field text-sm"
                    placeholder="Menu title"
                  />
                  {item.type === 'custom' && (
                    <input
                      type="text"
                      value={editData.url}
                      onChange={(e) => setEditData({ ...editData, url: e.target.value })}
                      className="input-field text-sm"
                      placeholder="URL"
                    />
                  )}
                  <div className="flex gap-2">
                    <button onClick={handleSave} className="btn-primary text-xs">
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="btn-secondary text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="font-medium text-gray-900">{item.title}</p>
                  <p className="text-xs text-gray-500">
                    {item.type === 'custom' ? item.url : `${item.type}: ${item.objectId || 'N/A'}`}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Indent/Outdent buttons */}
            {!isEditing && (
              <>
                {canIndent && (
                  <button
                    onClick={() => onIndent(item.id)}
                    className="text-gray-600 hover:text-blue-600 p-1"
                    title="Make sub-item (indent right)"
                  >
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                )}
                {canOutdent && (
                  <button
                    onClick={() => onOutdent(item.id)}
                    className="text-gray-600 hover:text-blue-600 p-1"
                    title="Move to parent level (outdent left)"
                  >
                    <ArrowUturnLeftIcon className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                Edit
              </button>
            )}
            <button
              onClick={() => onDelete(item.id)}
              className="text-red-600 hover:text-red-800"
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Render children */}
      {isExpanded && item.children && item.children.length > 0 && (
        <div>
          {item.children.map((child) => (
            <SortableMenuItem
              key={child.id}
              item={child}
              onDelete={onDelete}
              onUpdate={onUpdate}
              onIndent={onIndent}
              onOutdent={onOutdent}
              depth={depth + 1}
              canIndent={false}
              canOutdent={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Main Menu Builder Component
const MenuBuilder = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [menuData, setMenuData] = useState({ name: '', location: '' });
  const [menuItems, setMenuItems] = useState([]);
  const [locations, setLocations] = useState([]);
  const [content, setContent] = useState({ posts: [], pages: [], categories: [] });
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('posts');
  const [customLink, setCustomLink] = useState({ title: '', url: '' });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    fetchLocations();
    fetchContent();
    if (isEditMode) {
      fetchMenu();
    }
  }, [id]);

  const fetchLocations = async () => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${apiUrl}/admin/menus/locations`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLocations(response.data.locations || []);
    } catch (error) {
      console.error('Error fetching locations:', error);
      setLocations([]);
    }
  };

  const fetchContent = async () => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${apiUrl}/admin/menus/content`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setContent(response.data.content || { posts: [], pages: [], categories: [] });
    } catch (error) {
      console.error('Error fetching content:', error);
      setContent({ posts: [], pages: [], categories: [] });
    }
  };

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.get(
        `${apiUrl}/admin/menus/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const menu = response.data.menu;
      setMenuData({ name: menu.name, location: menu.location });
      setMenuItems(menu.items || []);
    } catch (error) {
      console.error('Error fetching menu:', error);
      setError('Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMenu = async () => {
    try {
      setSaving(true);
      setError('');

      if (!menuData.name || !menuData.location) {
        setError('Name and location are required');
        return;
      }

      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      if (isEditMode) {
        await axios.put(
          `${apiUrl}/admin/menus/${id}`,
          menuData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        const response = await axios.post(
          `${apiUrl}/admin/menus`,
          menuData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        navigate(`/menus/edit/${response.data.menu.id}`);
        return;
      }

      alert('Menu saved successfully!');
    } catch (error) {
      console.error('Error saving menu:', error);
      setError(error.response?.data?.message || 'Failed to save menu');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCustomLink = async () => {
    if (!customLink.title || !customLink.url) {
      alert('Please enter both title and URL');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.post(
        `${apiUrl}/admin/menus/${id}/items`,
        {
          title: customLink.title,
          url: customLink.url,
          type: 'custom',
          order: menuItems.length
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMenuItems([...menuItems, response.data.menuItem]);
      setCustomLink({ title: '', url: '' });
      alert('Custom link added!');
    } catch (error) {
      console.error('Error adding custom link:', error);
      alert('Failed to add custom link');
    }
  };

  const handleAddContent = async (item, type) => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.post(
        `${apiUrl}/admin/menus/${id}/items`,
        {
          title: item.title || item.name,
          url: `/${type}/${item.slug}`,
          type: type,
          objectId: item.id,
          order: menuItems.length
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMenuItems([...menuItems, response.data.menuItem]);
      alert(`${type} added to menu!`);
    } catch (error) {
      console.error('Error adding content:', error);
      alert('Failed to add content');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      await axios.delete(
        `${apiUrl}/admin/menus/items/${itemId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMenuItems(menuItems.filter(item => item.id !== itemId));
      alert('Menu item deleted!');
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
    }
  };

  const handleUpdateItem = async (itemId, data) => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      await axios.put(
        `${apiUrl}/admin/menus/items/${itemId}`,
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMenuItems(menuItems.map(item =>
        item.id === itemId ? { ...item, ...data } : item
      ));
      alert('Menu item updated!');
    } catch (error) {
      console.error('Error updating item:', error);
      alert('Failed to update item');
    }
  };

  // Helper function to flatten nested menu items
  const flattenMenuItems = (items, parentId = null) => {
    let flattened = [];
    items.forEach(item => {
      flattened.push({ ...item, parentId: item.parentId || parentId });
      if (item.children && item.children.length > 0) {
        flattened = flattened.concat(flattenMenuItems(item.children, item.id));
      }
    });
    return flattened;
  };

  // Indent item (make it a child of the previous sibling)
  const handleIndent = async (itemId) => {
    const flatItems = flattenMenuItems(menuItems);
    const itemIndex = flatItems.findIndex(i => i.id === itemId);
    
    if (itemIndex === 0) return; // Can't indent the first item

    const currentItem = flatItems[itemIndex];
    const previousItem = flatItems[itemIndex - 1];

    // Can only indent if previous item is at the same level
    if (currentItem.parentId !== previousItem.parentId) return;

    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      await axios.put(
        `${apiUrl}/admin/menus/items/${itemId}`,
        { parentId: previousItem.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh menu to get updated structure
      fetchMenu();
    } catch (error) {
      console.error('Error indenting item:', error);
      alert('Failed to indent item');
    }
  };

  // Outdent item (move to parent's level)
  const handleOutdent = async (itemId) => {
    const flatItems = flattenMenuItems(menuItems);
    const currentItem = flatItems.find(i => i.id === itemId);

    if (!currentItem.parentId) return; // Already at top level

    const parentItem = flatItems.find(i => i.id === currentItem.parentId);
    const newParentId = parentItem ? parentItem.parentId : null;

    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      await axios.put(
        `${apiUrl}/admin/menus/items/${itemId}`,
        { parentId: newParentId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh menu to get updated structure
      fetchMenu();
    } catch (error) {
      console.error('Error outdenting item:', error);
      alert('Failed to outdent item');
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = menuItems.findIndex(item => item.id === active.id);
    const newIndex = menuItems.findIndex(item => item.id === over.id);

    const newItems = arrayMove(menuItems, oldIndex, newIndex);
    setMenuItems(newItems);

    // Update order on server
    try {
      const token = localStorage.getItem('token');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const updates = newItems.map((item, index) => ({
        id: item.id,
        order: index,
        parentId: item.parentId || null
      }));

      await axios.put(
        `${apiUrl}/admin/menus/${id}/reorder`,
        { items: updates },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error('Error reordering items:', error);
      alert('Failed to save new order');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/menus')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Menus
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditMode ? 'Edit Menu' : 'Create New Menu'}
        </h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Menu Settings */}
        <div className="lg:col-span-1 space-y-6">
          {/* Menu Details */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Menu Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Menu Name *
                </label>
                <input
                  type="text"
                  value={menuData.name}
                  onChange={(e) => setMenuData({ ...menuData, name: e.target.value })}
                  className="input-field"
                  placeholder="Main Menu"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <select
                  value={menuData.location}
                  onChange={(e) => setMenuData({ ...menuData, location: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select location</option>
                  {locations.map(loc => (
                    <option key={loc.value} value={loc.value}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleSaveMenu}
                disabled={saving}
                className="w-full btn-primary disabled:opacity-50"
              >
                {saving ? 'Saving...' : isEditMode ? 'Update Menu' : 'Create Menu'}
              </button>
            </div>
          </div>

          {/* Add Items */}
          {isEditMode && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Add Items</h3>

              {/* Tabs */}
              <div className="flex border-b border-gray-200 mb-4">
                <button
                  onClick={() => setActiveTab('posts')}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === 'posts'
                      ? 'border-b-2 border-primary-600 text-primary-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Posts
                </button>
                <button
                  onClick={() => setActiveTab('pages')}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === 'pages'
                      ? 'border-b-2 border-primary-600 text-primary-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Pages
                </button>
                <button
                  onClick={() => setActiveTab('categories')}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === 'categories'
                      ? 'border-b-2 border-primary-600 text-primary-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Categories
                </button>
                <button
                  onClick={() => setActiveTab('custom')}
                  className={`px-4 py-2 text-sm font-medium ${
                    activeTab === 'custom'
                      ? 'border-b-2 border-primary-600 text-primary-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Custom Link
                </button>
              </div>

              {/* Content Lists */}
              <div className="max-h-96 overflow-y-auto">
                {activeTab === 'posts' && (
                  <div className="space-y-2">
                    {content.posts.map(post => (
                      <div key={post.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                        <span className="text-sm">{post.title}</span>
                        <button
                          onClick={() => handleAddContent(post, 'post')}
                          className="text-xs btn-secondary"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'pages' && (
                  <div className="space-y-2">
                    {content.pages.map(page => (
                      <div key={page.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                        <span className="text-sm">{page.title}</span>
                        <button
                          onClick={() => handleAddContent(page, 'page')}
                          className="text-xs btn-secondary"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'categories' && (
                  <div className="space-y-2">
                    {content.categories.map(cat => (
                      <div key={cat.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                        <span className="text-sm">{cat.name}</span>
                        <button
                          onClick={() => handleAddContent(cat, 'category')}
                          className="text-xs btn-secondary"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'custom' && (
                  <div className="space-y-4">
                    <input
                      type="text"
                      value={customLink.title}
                      onChange={(e) => setCustomLink({ ...customLink, title: e.target.value })}
                      className="input-field"
                      placeholder="Link Text"
                    />
                    <input
                      type="text"
                      value={customLink.url}
                      onChange={(e) => setCustomLink({ ...customLink, url: e.target.value })}
                      className="input-field"
                      placeholder="https://example.com"
                    />
                    <button
                      onClick={handleAddCustomLink}
                      className="w-full btn-primary"
                    >
                      <PlusIcon className="w-4 h-4 inline mr-2" />
                      Add Custom Link
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Menu Structure */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Menu Structure</h3>

            {!isEditMode ? (
              <div className="text-center py-12 text-gray-500">
                <Bars3Icon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>Save the menu first to add items</p>
              </div>
            ) : menuItems.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Bars3Icon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No menu items yet</p>
                <p className="text-sm mt-2">Add items from the left panel</p>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={menuItems.map(item => item.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {menuItems.map((item, index) => {
                    const flatItems = flattenMenuItems(menuItems);
                    const flatIndex = flatItems.findIndex(i => i.id === item.id);
                    const canIndent = flatIndex > 0 && flatItems[flatIndex - 1]?.parentId === item.parentId;
                    const canOutdent = item.parentId !== null;
                    
                    return (
                      <SortableMenuItem
                        key={item.id}
                        item={item}
                        onDelete={handleDeleteItem}
                        onUpdate={handleUpdateItem}
                        onIndent={handleIndent}
                        onOutdent={handleOutdent}
                        canIndent={canIndent}
                        canOutdent={canOutdent}
                      />
                    );
                  })}
                </SortableContext>
              </DndContext>
            )}
          </div>

          {/* Instructions */}
          <div className="card mt-6 bg-blue-50 border border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">💡 How to use:</h4>
            <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
              <li>Drag menu items to reorder them</li>
              <li>Use → arrow to make an item a sub-item (nest under previous item)</li>
              <li>Use ↩ arrow to move a sub-item back to parent level</li>
              <li>Click ▼ to collapse/expand sub-items</li>
              <li>Click "Edit" to change item details</li>
              <li>Click trash icon to delete items</li>
              <li>Use the left panel to add new items</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuBuilder;