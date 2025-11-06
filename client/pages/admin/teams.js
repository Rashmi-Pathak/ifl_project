// Page: /client/pages/admin/teams.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import AdminLayout from '../../components/AdminLayout';
import { Plus, Edit, Trash2 } from 'lucide-react';

// Helper to get JWT token from localStorage
const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export default function AdminTeamsPage() {
  const [teams, setTeams] = useState([]);
  const [venues, setVenues] = useState([]); // For dropdown
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State for the Add/Edit Form (Modal Simulation)
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTeam, setCurrentTeam] = useState({ id: null, name: '', short_name: '', logo_url: '', home_venue_id: '' });

  // Fetch Teams and Venues
  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = getAuthHeaders();
      if (!headers.Authorization) throw new Error("No auth token found.");

      const [teamsRes, venuesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/teams', { headers }),
        axios.get('http://localhost:5000/api/venues', { headers }) // Fetch venues too
      ]);
      setTeams(teamsRes.data);
      setVenues(venuesRes.data);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch data');
       if (err.response?.status === 401 || err.response?.status === 403) {
         // Redirect to login if token is invalid/missing
         window.location.href = '/admin/login'; // Simple redirect
       }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []); // Fetch on mount

  // --- Form Handling ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentTeam(prev => ({ ...prev, [name]: value }));
  };

  const handleAddNew = () => {
    setIsEditing(false);
    setCurrentTeam({ id: null, name: '', short_name: '', logo_url: '', home_venue_id: '' });
    setShowForm(true);
    setError(''); // Clear errors when opening form
  };

  const handleEdit = (team) => {
    setIsEditing(true);
    // Ensure home_venue_id is an empty string if null/undefined for the select dropdown
    setCurrentTeam({
        id: team.team_id,
        name: team.name,
        short_name: team.short_name,
        logo_url: team.logo_url || '',
        home_venue_id: team.home_venue_id || ''
    });
    setShowForm(true);
    setError(''); // Clear errors when opening form
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); // Indicate loading during submit
    setError(''); // Clear previous submission errors
    const headers = getAuthHeaders();
    const url = isEditing
      ? `http://localhost:5000/api/admin/teams/${currentTeam.id}`
      : 'http://localhost:5000/api/admin/teams';
    const method = isEditing ? 'put' : 'post';

    // Prepare data, ensuring venue_id is null if empty string
    const dataToSend = {
         ...currentTeam,
         home_venue_id: currentTeam.home_venue_id === '' ? null : currentTeam.home_venue_id
     };
     // Remove id from data if creating (POST request)
     if (!isEditing) {
         delete dataToSend.id;
     }


    try {
      await axios[method](url, dataToSend, { headers });
      setShowForm(false);
      fetchData(); // Refresh the list after success
    } catch (err) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} team:`, err);
       setError(err.response?.data?.error || err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} team`);
       setLoading(false); // Stop loading indicator on error
    }
    // setLoading(false) is handled in fetchData's finally block
  };

  // --- Delete Handling ---
  const handleDelete = async (teamId) => {
    // Simple confirmation - enhance this in a real app
    if (window.confirm('Are you sure you want to delete this team? This might fail if players or matches are associated with it.')) {
      setLoading(true); // Indicate loading
       setError('');
      const headers = getAuthHeaders();
      try {
        await axios.delete(`http://localhost:5000/api/admin/teams/${teamId}`, { headers });
        fetchData(); // Refresh list
      } catch (err) {
        console.error("Error deleting team:", err);
        setError(err.response?.data?.error || err.response?.data?.message || 'Failed to delete team');
        setLoading(false); // Stop loading indicator on error
      }
       // setLoading(false) is handled in fetchData's finally block
    }
  };


  return (
    <>
      <Head>
        <title>Manage Teams | IFL Admin</title>
      </Head>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Teams</h1>
        <button
          onClick={handleAddNew}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded inline-flex items-center"
        >
          <Plus size={18} className="mr-2" /> Add New Team
        </button>
      </div>

      {/* Loading and Error Display */}
      {loading && <p>Loading teams...</p>}
      {error && !showForm && <p className="text-red-500 mb-4">Error: {error}</p>}

      {/* Teams Table */}
      {!loading && !error && (
        <div className="bg-gray-800 shadow-md rounded-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Logo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Short Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Home Venue</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {teams.map((team) => (
                <tr key={team.team_id} className="hover:bg-gray-750">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <img src={team.logo_url || 'https://placehold.co/40x40/cccccc/ffffff?text=?'} alt="" className="w-8 h-8 rounded-full object-cover"/>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{team.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{team.short_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{team.venue_name || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleEdit(team)} className="text-indigo-400 hover:text-indigo-300 mr-3"><Edit size={16}/></button>
                    <button onClick={() => handleDelete(team.team_id)} className="text-red-500 hover:text-red-400"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
       {!loading && !error && teams.length === 0 && (
         <p className="text-gray-500 mt-4">No teams found. Add one!</p>
       )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Team' : 'Add New Team'}</h2>
            {/* Display form-specific errors here */}
             {error && <p className="text-red-500 mb-4 text-sm">Error: {error}</p>}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-300">Team Name *</label>
                <input type="text" name="name" id="name" value={currentTeam.name} onChange={handleInputChange} required className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"/>
              </div>
              <div>
                <label htmlFor="short_name" className="block text-sm font-medium text-gray-300">Short Name *</label>
                <input type="text" name="short_name" id="short_name" value={currentTeam.short_name} onChange={handleInputChange} required maxLength="10" className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"/>
              </div>
              <div>
                <label htmlFor="logo_url" className="block text-sm font-medium text-gray-300">Logo URL</label>
                <input type="url" name="logo_url" id="logo_url" value={currentTeam.logo_url} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white"/>
              </div>
              <div>
                <label htmlFor="home_venue_id" className="block text-sm font-medium text-gray-300">Home Venue</label>
                <select name="home_venue_id" id="home_venue_id" value={currentTeam.home_venue_id} onChange={handleInputChange} className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white">
                  <option value="">-- Select Venue --</option>
                  {venues.map(venue => (
                    <option key={venue.venue_id} value={venue.venue_id}>{venue.name} ({venue.city})</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">Cancel</button>
                <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50">
                   {loading ? 'Saving...' : (isEditing ? 'Update Team' : 'Create Team')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

// Apply the AdminLayout to this page
AdminTeamsPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};