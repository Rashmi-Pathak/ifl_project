// Page: /client/pages/admin/news.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import AdminLayout from '../../components/AdminLayout';
import { Plus, Edit, Trash2 } from 'lucide-react';

// Helper to get JWT token
const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
};

const CATEGORIES = ['Match Report', 'Team News', 'Transfer News', 'Announcement']; // News Categories

export default function AdminNewsPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentArticle, setCurrentArticle] = useState({
    id: null, title: '', content: '', slug: '',
    featured_image_url: '', category: ''
  });

  // Fetch Articles
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = getAuthHeaders();
      if (!headers.Authorization) throw new Error("No auth token found.");

      const response = await axios.get('http://localhost:5000/api/admin/news', { headers });
      setArticles(response.data || []);
    } catch (err) {
      console.error("Error fetching articles:", err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch articles');
      if (err.response?.status === 401 || err.response?.status === 403) {
        window.location.href = '/admin/login';
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Generate slug from title (basic version)
  const generateSlug = (title) => {
      if (!title) return '';
      return title.toLowerCase()
                  .trim()
                  .replace(/\s+/g, '-')           // Replace spaces with -
                  .replace(/[^\w-]+/g, '')       // Remove all non-word chars
                  .replace(/--+/g, '-')           // Replace multiple - with single -
                  .replace(/^-+/, '')             // Trim - from start of text
                  .replace(/-+$/, '');            // Trim - from end of text
  };


  // --- Form Handling ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentArticle(prev => {
        const newState = { ...prev, [name]: value };
        // Auto-generate slug when title changes, unless editing or slug already set
        if (name === 'title' && !isEditing && !prev.slug) { // Only auto-generate if slug is empty & creating
            newState.slug = generateSlug(value);
        }
         // Or maybe always generate if creating? User can override.
        // if (name === 'title' && !isEditing) {
        //     newState.slug = generateSlug(value);
        // }
        return newState;
    });
  };

  const handleAddNew = () => {
    setIsEditing(false);
    setCurrentArticle({ id: null, title: '', content: '', slug: '', featured_image_url: '', category: '' });
    setShowForm(true);
    setError('');
  };

  const handleEdit = async (articleId) => {
    setIsEditing(true);
    setError('');
    setLoading(true); // Show loading while fetching article details
    setShowForm(true); // Open form immediately
     try {
        const headers = getAuthHeaders();
        const response = await axios.get(`http://localhost:5000/api/admin/news/${articleId}`, { headers });
        // Populate form, handle nulls
        setCurrentArticle({
            id: response.data.article_id,
            title: response.data.title || '',
            content: response.data.content || '',
            slug: response.data.slug || '',
            featured_image_url: response.data.featured_image_url || '',
            category: response.data.category || ''
        });
     } catch (err) {
         console.error("Error fetching article for edit:", err);
         setError(err.response?.data?.message || err.message || 'Failed to load article data.');
         setShowForm(false); // Close form on error
     } finally {
         setLoading(false);
     }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const headers = getAuthHeaders();
    const url = isEditing
      ? `http://localhost:5000/api/admin/news/${currentArticle.id}`
      : 'http://localhost:5000/api/admin/news';
    const method = isEditing ? 'put' : 'post';

    const dataToSend = { ...currentArticle };
    if (!isEditing) {
        delete dataToSend.id; // Remove id when creating
    }

    try {
      await axios[method](url, dataToSend, { headers });
      setShowForm(false);
      fetchData(); // Refresh list
    } catch (err) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} article:`, err);
       setError(err.response?.data?.error || err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} article`);
       setLoading(false);
    }
  };

  // --- Delete Handling ---
  const handleDelete = async (articleId) => {
    if (window.confirm('Are you sure you want to delete this article?')) {
      setLoading(true);
       setError('');
      const headers = getAuthHeaders();
      try {
        await axios.delete(`http://localhost:5000/api/admin/news/${articleId}`, { headers });
        fetchData(); // Refresh list
      } catch (err) {
        console.error("Error deleting article:", err);
        setError(err.response?.data?.error || err.response?.data?.message || 'Failed to delete article');
        setLoading(false);
      }
    }
  };

    // Helper to format date/time for display
  const formatDisplayDateTime = (dateTimeString) => {
      // ... (same as in AdminMatchesPage) ...
       if (!dateTimeString) return '-'; try { return new Date(dateTimeString).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return 'Invalid'; }
  };


  return (
    <>
      <Head>
        <title>Manage News | IFL Admin</title>
      </Head>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage News Articles</h1>
        <button
          onClick={handleAddNew}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded inline-flex items-center"
        >
          <Plus size={18} className="mr-2" /> Add New Article
        </button>
      </div>

      {loading && <p>Loading articles...</p>}
      {error && !showForm && <p className="text-red-500 mb-4">Error: {error}</p>}

      {/* Articles Table */}
      {!loading && !error && (
        <div className="bg-gray-800 shadow-md rounded-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Slug</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Published</th>
                {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Author</th> */}
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {articles.map((article) => (
                <tr key={article.article_id} className="hover:bg-gray-750">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{article.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-mono">{article.slug}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{article.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{formatDisplayDateTime(article.published_at)}</td>
                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{article.author_name || 'N/A'}</td> */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleEdit(article.article_id)} className="text-indigo-400 hover:text-indigo-300 mr-3"><Edit size={16}/></button>
                    <button onClick={() => handleDelete(article.article_id)} className="text-red-500 hover:text-red-400"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
       {!loading && !error && articles.length === 0 && (
         <p className="text-gray-500 mt-4">No articles found. Add one!</p>
       )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-3xl my-8"> {/* Wider modal */}
            <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Article' : 'Add New Article'}</h2>
            {error && <p className="text-red-500 mb-4 text-sm">Error: {error}</p>}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-300">Title *</label>
                <input type="text" name="title" id="title" value={currentArticle.title} onChange={handleInputChange} required className="mt-1 block w-full input-style"/>
              </div>
              {/* Slug */}
               <div>
                <label htmlFor="slug" className="block text-sm font-medium text-gray-300">Slug * <span className="text-xs text-gray-500">(auto-generated or custom: lowercase, numbers, hyphens)</span></label>
                <input type="text" name="slug" id="slug" value={currentArticle.slug} onChange={handleInputChange} required pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$" className="mt-1 block w-full input-style font-mono"/>
              </div>
               {/* Category & Image */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-300">Category *</label>
                    <select name="category" id="category" value={currentArticle.category} onChange={handleInputChange} required className="mt-1 block w-full input-style">
                      <option value="">-- Select Category --</option>
                      {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                   <div>
                    <label htmlFor="featured_image_url" className="block text-sm font-medium text-gray-300">Featured Image URL</label>
                    <input type="url" name="featured_image_url" id="featured_image_url" value={currentArticle.featured_image_url} onChange={handleInputChange} placeholder="https://example.com/image.jpg" className="mt-1 block w-full input-style"/>
                  </div>
               </div>
              {/* Content */}
              <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-300">Content * <span className="text-xs text-gray-500">(Basic HTML allowed if needed)</span></label>
                <textarea name="content" id="content" value={currentArticle.content} onChange={handleInputChange} required rows="10" className="mt-1 block w-full input-style"></textarea>
              </div>

              {/* Buttons */}
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">Cancel</button>
                <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50">
                   {loading ? 'Saving...' : (isEditing ? 'Update Article' : 'Create Article')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

       {/* Reusing input style helper */}
      <style jsx>{`
        .input-style { /* Basic styles */ padding: 0.5rem 0.75rem; background-color: #4A5568; border: 1px solid #718096; border-radius: 0.375rem; color: white; appearance: none; }
         select.input-style { background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e"); background-position: right 0.5rem center; background-repeat: no-repeat; background-size: 1.5em 1.5em; padding-right: 2.5rem; }
        textarea.input-style { min-height: 150px; }
      `}</style>
    </>
  );
}

// Apply AdminLayout
AdminNewsPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};