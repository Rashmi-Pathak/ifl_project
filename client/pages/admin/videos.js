// Page: /client/pages/admin/videos.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import AdminLayout from '../../components/AdminLayout';
import { Plus, Edit, Trash2, Youtube } from 'lucide-react'; // Changed icon

// Helper to get JWT token
const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
};

const CATEGORIES = ['Highlights', 'Interview', 'Press Conference', 'Goal of the Week', 'Exclusive']; // Video Categories

export default function AdminVideosPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentVideo, setCurrentVideo] = useState({
    id: null, title: '', description: '', embed_url: '',
    thumbnail_url: '', category: '', match_id: '' // Add match_id if linking
  });

  // Fetch Videos
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = getAuthHeaders();
      if (!headers.Authorization) throw new Error("No auth token found.");

      const response = await axios.get('http://localhost:5000/api/admin/videos', { headers });
      setVideos(response.data || []);
    } catch (err) {
      console.error("Error fetching videos:", err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch videos');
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


  // --- Form Handling ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentVideo(prev => ({ ...prev, [name]: value }));
  };

  const handleAddNew = () => {
    setIsEditing(false);
    setCurrentVideo({ id: null, title: '', description: '', embed_url: '', thumbnail_url: '', category: '', match_id: '' });
    setShowForm(true);
    setError('');
  };

  const handleEdit = (video) => {
    setIsEditing(true);
    // Populate form, handle nulls
    setCurrentVideo({
        id: video.video_id,
        title: video.title || '',
        description: video.description || '',
        embed_url: video.embed_url || '',
        thumbnail_url: video.thumbnail_url || '',
        category: video.category || '',
        match_id: video.match_id || '' // Handle match link
    });
    setShowForm(true);
    setError('');
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const headers = getAuthHeaders();
    const url = isEditing
      ? `http://localhost:5000/api/admin/videos/${currentVideo.id}`
      : 'http://localhost:5000/api/admin/videos';
    const method = isEditing ? 'put' : 'post';

    // Prepare data, ensure empty optional fields are null
    const dataToSend = {
         ...currentVideo,
         description: currentVideo.description === '' ? null : currentVideo.description,
         thumbnail_url: currentVideo.thumbnail_url === '' ? null : currentVideo.thumbnail_url,
         match_id: currentVideo.match_id === '' ? null : parseInt(currentVideo.match_id) // Convert to int or null
     };
     if (!isEditing) {
         delete dataToSend.id; // Remove id when creating
     }


    try {
      await axios[method](url, dataToSend, { headers });
      setShowForm(false);
      fetchData(); // Refresh list
    } catch (err) {
      console.error(`Error ${isEditing ? 'updating' : 'adding'} video:`, err);
       setError(err.response?.data?.error || err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'add'} video`);
       setLoading(false);
    }
  };

  // --- Delete Handling ---
  const handleDelete = async (videoId) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      setLoading(true);
       setError('');
      const headers = getAuthHeaders();
      try {
        await axios.delete(`http://localhost:5000/api/admin/videos/${videoId}`, { headers });
        fetchData(); // Refresh list
      } catch (err) {
        console.error("Error deleting video:", err);
        setError(err.response?.data?.error || err.response?.data?.message || 'Failed to delete video');
        setLoading(false);
      }
    }
  };

  // Helper to format date/time
  const formatDisplayDateTime = (dateTimeString) => {
       if (!dateTimeString) return '-'; try { return new Date(dateTimeString).toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return 'Invalid'; }
  };


  return (
    <>
      <Head>
        <title>Manage Videos | IFL Admin</title>
      </Head>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Videos</h1>
        <button
          onClick={handleAddNew}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded inline-flex items-center"
        >
          <Plus size={18} className="mr-2" /> Add New Video
        </button>
      </div>

      {loading && <p>Loading videos...</p>}
      {error && !showForm && <p className="text-red-500 mb-4">Error: {error}</p>}

      {/* Videos Table */}
      {!loading && !error && (
        <div className="bg-gray-800 shadow-md rounded-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Thumbnail</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Embed URL</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Published</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {videos.map((video) => (
                <tr key={video.video_id} className="hover:bg-gray-750">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <img src={video.thumbnail_url || 'https://placehold.co/80x45/cccccc/ffffff?text=Vid'} alt="" className="w-20 h-auto object-cover rounded"/>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{video.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{video.category}</td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                       <a href={video.embed_url} target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 flex items-center">
                          <Youtube size={16} className="mr-1 inline"/> Link
                       </a>
                    </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{formatDisplayDateTime(video.published_at)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleEdit(video)} className="text-indigo-400 hover:text-indigo-300 mr-3"><Edit size={16}/></button>
                    <button onClick={() => handleDelete(video.video_id)} className="text-red-500 hover:text-red-400"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
       {!loading && !error && videos.length === 0 && (
         <p className="text-gray-500 mt-4">No videos found. Add one!</p>
       )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl my-8">
            <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Video' : 'Add New Video'}</h2>
            {error && <p className="text-red-500 mb-4 text-sm">Error: {error}</p>}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-300">Title *</label>
                <input type="text" name="title" id="title" value={currentVideo.title} onChange={handleInputChange} required className="mt-1 block w-full input-style"/>
              </div>
               {/* Embed URL & Category */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                    <label htmlFor="embed_url" className="block text-sm font-medium text-gray-300">YouTube Embed URL *</label>
                    <input type="url" name="embed_url" id="embed_url" value={currentVideo.embed_url} onChange={handleInputChange} required placeholder="https://www.youtube.com/embed/VIDEO_ID" className="mt-1 block w-full input-style"/>
                  </div>
                   <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-300">Category *</label>
                    <select name="category" id="category" value={currentVideo.category} onChange={handleInputChange} required className="mt-1 block w-full input-style">
                      <option value="">-- Select Category --</option>
                      {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
               </div>
               {/* Thumbnail URL */}
               <div>
                <label htmlFor="thumbnail_url" className="block text-sm font-medium text-gray-300">Thumbnail URL</label>
                <input type="url" name="thumbnail_url" id="thumbnail_url" value={currentVideo.thumbnail_url} onChange={handleInputChange} placeholder="https://example.com/image.jpg" className="mt-1 block w-full input-style"/>
              </div>
              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-300">Description</label>
                <textarea name="description" id="description" value={currentVideo.description} onChange={handleInputChange} rows="3" className="mt-1 block w-full input-style"></textarea>
              </div>
               {/* Optional: Link to Match */}
              {/* <div>
                 <label htmlFor="match_id" className="block text-sm font-medium text-gray-300">Related Match (Optional)</label>
                 <select name="match_id" id="match_id" value={currentVideo.match_id} onChange={handleInputChange} className="mt-1 block w-full input-style">
                   <option value="">-- None --</option>
                   { Add logic to fetch and list matches here later if needed }
                 </select>
               </div> */}


              {/* Buttons */}
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">Cancel</button>
                <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50">
                   {loading ? 'Saving...' : (isEditing ? 'Update Video' : 'Add Video')}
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
        textarea.input-style { min-height: 80px; }
      `}</style>
    </>
  );
}

// Apply AdminLayout
AdminVideosPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};