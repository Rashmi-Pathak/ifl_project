// Page: /client/pages/admin/matches.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import AdminLayout from '../../components/AdminLayout';
import { Plus, Edit, Trash2, Calendar, Clock } from 'lucide-react';

// Helper to get JWT token
const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        console.error("Admin token not found in localStorage.");
        return {};
    }
    return { Authorization: `Bearer ${token}` };
};

const MATCH_STATUSES = ['Scheduled', 'Live', 'Full-Time', 'Postponed'];

export default function AdminMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentMatch, setCurrentMatch] = useState({
    id: null, season_id: 1, // Default to season 1
    matchweek: '', match_datetime: '', status: 'Scheduled',
    home_team_id: '', away_team_id: '', venue_id: '',
    home_team_score: 0, away_team_score: 0
  });

  // Fetch Matches, Teams, Venues
  const fetchData = async () => {
    setLoading(true);
    setError('');
    const headers = getAuthHeaders();

     if (!headers.Authorization) {
         setError("Authentication required. Redirecting to login...");
         setTimeout(() => { window.location.href = '/admin/login'; }, 1500);
         setLoading(false);
         return;
     }

    try {
      const [matchesRes, teamsRes, venuesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/matches', { headers }),
        axios.get('http://localhost:5000/api/admin/teams', { headers }), // Need teams for dropdown
        axios.get('http://localhost:5000/api/venues', { headers })     // Need venues for dropdown
      ]);

      setMatches(matchesRes.data || []);
      setTeams(teamsRes.data || []);
      setVenues(venuesRes.data || []);

    } catch (err) {
      console.error("Error fetching data:", err);
      let errorMsg = 'Failed to fetch data';
      if (err.response) {
          errorMsg = `Server Error ${err.response.status}: ${err.response.data?.message || err.response.data?.error || err.message}`;
           if (err.response.status === 401 || err.response.status === 403) {
              errorMsg = "Authentication failed. Redirecting to login...";
              setTimeout(() => { window.location.href = '/admin/login'; }, 1500);
           }
      } else if (err.request) {
          errorMsg = "Network Error: Could not reach the server.";
      } else {
          errorMsg = `Request Error: ${err.message}`;
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

   // Helper to format date for datetime-local input (YYYY-MM-DDTHH:mm)
  const formatDateTimeForInput = (dateTimeString) => {
      if (!dateTimeString) return '';
      try {
          const date = new Date(dateTimeString);
          const timezoneOffset = date.getTimezoneOffset() * 60000;
          const localISOTime = new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
          return localISOTime;
      } catch (e) { console.error("Error formatting date:", e); return ''; }
  };


  // --- Form Handling ---
  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setCurrentMatch(prev => ({
      ...prev,
      // Handle number inputs specifically, allowing empty string but converting to number/null on submit
      [name]: (type === 'number' && value === '') ? '' : type === 'number' ? parseInt(value) : value
    }));
  };


  const handleAddNew = () => {
    setIsEditing(false);
    // Reset form state correctly, including scores as empty strings initially for controlled inputs
    setCurrentMatch({ id: null, season_id: 1, matchweek: '', match_datetime: '', status: 'Scheduled', home_team_id: '', away_team_id: '', venue_id: '', home_team_score: '', away_team_score: '' });
    setShowForm(true);
    setError('');
  };

  const handleEdit = (match) => {
    setIsEditing(true);
     // Set scores to empty string if null/0 for initial display in number input
    setCurrentMatch({
        id: match.match_id,
        season_id: match.season_id || 1,
        matchweek: match.matchweek || '',
        match_datetime: formatDateTimeForInput(match.match_datetime),
        status: match.status || 'Scheduled',
        home_team_id: match.home_team_id || '',
        away_team_id: match.away_team_id || '',
        venue_id: match.venue_id || '',
        home_team_score: match.home_team_score ?? '', // Use ?? '' for null/undefined -> ''
        away_team_score: match.away_team_score ?? '' // Use ?? '' for null/undefined -> ''
    });
    setShowForm(true);
    setError('');
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    // Basic validation for teams being the same
    if (currentMatch.home_team_id && currentMatch.away_team_id && currentMatch.home_team_id === currentMatch.away_team_id){
        setError("Home and Away teams cannot be the same.");
        return; // Prevent submission
    }

    setLoading(true);
    setError('');
    const headers = getAuthHeaders();
    const url = isEditing
      ? `http://localhost:5000/api/admin/matches/${currentMatch.id}`
      : 'http://localhost:5000/api/admin/matches';
    const method = isEditing ? 'put' : 'post';

     // Prepare data: convert empty strings/NaN scores to 0, venue/week to null if empty
     const dataToSend = {
         ...currentMatch,
         home_team_score: isNaN(parseInt(currentMatch.home_team_score)) ? 0 : parseInt(currentMatch.home_team_score),
         away_team_score: isNaN(parseInt(currentMatch.away_team_score)) ? 0 : parseInt(currentMatch.away_team_score),
         venue_id: currentMatch.venue_id === '' ? null : parseInt(currentMatch.venue_id),
         matchweek: currentMatch.matchweek === '' ? null : parseInt(currentMatch.matchweek),
         // Ensure team IDs are integers
         home_team_id: parseInt(currentMatch.home_team_id),
         away_team_id: parseInt(currentMatch.away_team_id)
     };
     if (!isEditing) {
         delete dataToSend.id; // Remove id field when creating
     }

    try {
      await axios[method](url, dataToSend, { headers });
      setShowForm(false);
      fetchData(); // Refresh list
    } catch (err) {
      console.error(`Error ${isEditing ? 'updating' : 'scheduling'} match:`, err);
      setError(err.response?.data?.error || err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'schedule'} match`);
      setLoading(false); // Only set loading false on error here, success relies on fetchData
    }
    // setLoading(false) is handled by fetchData's finally block on success
  };

  // --- Delete Handling ---
  const handleDelete = async (matchId) => {
    if (window.confirm('Are you sure you want to delete this match and ALL its associated events? This cannot be undone.')) {
      setLoading(true);
      setError('');
      const headers = getAuthHeaders();
      try {
        await axios.delete(`http://localhost:5000/api/admin/matches/${matchId}`, { headers });
        fetchData(); // Refresh list
      } catch (err) {
        console.error("Error deleting match:", err);
        setError(err.response?.data?.error || err.response?.data?.message || 'Failed to delete match');
        setLoading(false); // Stop loading on error
      }
      // setLoading(false) is handled by fetchData's finally block on success
    }
  };

   // Helper to format date/time for display
  const formatDisplayDateTime = (dateTimeString) => {
      if (!dateTimeString) return 'TBD';
      try {
          return new Date(dateTimeString).toLocaleString('en-US', {
              year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true
          });
      } catch (e) { return 'Invalid Date'; }
  };

  // --- START OF JSX RETURN ---
  return (
    <>
      <Head>
        <title>Manage Matches | IFL Admin</title>
      </Head>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Matches</h1>
        <button
          onClick={handleAddNew}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded inline-flex items-center"
        >
          <Plus size={18} className="mr-2" /> Schedule New Match
        </button>
      </div>

      {loading && <p>Loading matches...</p>}
      {error && !showForm && <p className="text-red-500 mb-4">Error: {error}</p>}

      {/* Matches Table */}
      {!loading && !error && (
        <div className="bg-gray-800 shadow-md rounded-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date & Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Home</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Score</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Away</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Venue</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {matches.map((match) => (
                <tr key={match.match_id} className="hover:bg-gray-750">
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-300">{formatDisplayDateTime(match.match_datetime)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">{match.home_team_short_name}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-center font-bold">
                    {match.status === 'Scheduled' || match.status === 'Postponed' ? '-' : `${match.home_team_score ?? 0} - ${match.away_team_score ?? 0}`} {/* Use ?? 0 */}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">{match.away_team_short_name}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs font-semibold">
                     <span className={`px-2 inline-flex leading-5 rounded-full ${
                         match.status === 'Full-Time' ? 'bg-red-900 text-red-100' :
                         match.status === 'Live' ? 'bg-green-900 text-green-100' :
                         match.status === 'Postponed' ? 'bg-yellow-900 text-yellow-100' :
                         'bg-gray-600 text-gray-100'
                     }`}>
                       {match.status}
                     </span>
                   </td>
                   <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-400">{match.venue_name || 'N/A'}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleEdit(match)} className="text-indigo-400 hover:text-indigo-300 mr-3"><Edit size={16}/></button>
                    <button onClick={() => handleDelete(match.match_id)} className="text-red-500 hover:text-red-400"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
       {!loading && !error && matches.length === 0 && (
         <p className="text-gray-500 mt-4">No matches scheduled yet.</p>
       )}

      {/* Add/Edit Form Modal */}
      {showForm && (
         <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl my-8">
            <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Match' : 'Schedule New Match'}</h2>
            {error && <p className="text-red-500 mb-4 text-sm">Error: {error}</p>}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Row 1: Teams */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="home_team_id" className="block text-sm font-medium text-gray-300">Home Team *</label>
                    <select name="home_team_id" id="home_team_id" value={currentMatch.home_team_id} onChange={handleInputChange} required className="mt-1 block w-full input-style">
                      <option value="">-- Select Home Team --</option>
                      {teams.map(team => <option key={team.team_id} value={team.team_id}>{team.name} ({team.short_name})</option>)}
                    </select>
                  </div>
                   <div>
                    <label htmlFor="away_team_id" className="block text-sm font-medium text-gray-300">Away Team *</label>
                    <select name="away_team_id" id="away_team_id" value={currentMatch.away_team_id} onChange={handleInputChange} required className="mt-1 block w-full input-style">
                      <option value="">-- Select Away Team --</option>
                       {/* Filter out the selected home team */}
                       {teams.filter(t => t.team_id !== parseInt(currentMatch.home_team_id)).map(team => (
                        <option key={team.team_id} value={team.team_id}>{team.name} ({team.short_name})</option>
                      ))}
                    </select>
                  </div>
              </div>
               {/* Row 2: Date/Time & Venue */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="match_datetime" className="block text-sm font-medium text-gray-300">Date & Time *</label>
                    <input type="datetime-local" name="match_datetime" id="match_datetime" value={currentMatch.match_datetime} onChange={handleInputChange} required className="mt-1 block w-full input-style date-input-style"/>
                  </div>
                  <div>
                    <label htmlFor="venue_id" className="block text-sm font-medium text-gray-300">Venue</label>
                    <select name="venue_id" id="venue_id" value={currentMatch.venue_id} onChange={handleInputChange} className="mt-1 block w-full input-style">
                      <option value="">-- Select Venue --</option>
                      {venues.map(venue => <option key={venue.venue_id} value={venue.venue_id}>{venue.name} ({venue.city})</option>)}
                    </select>
                  </div>
               </div>
                {/* Row 3: Week & Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="matchweek" className="block text-sm font-medium text-gray-300">Matchweek</label>
                        <input type="number" name="matchweek" id="matchweek" value={currentMatch.matchweek} onChange={handleInputChange} min="1" className="mt-1 block w-full input-style"/>
                    </div>
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-300">Status *</label>
                        <select name="status" id="status" value={currentMatch.status} onChange={handleInputChange} required className="mt-1 block w-full input-style">
                        {MATCH_STATUSES.map(stat => <option key={stat} value={stat}>{stat}</option>)}
                        </select>
                    </div>
                </div>

                {/* Row 4: Scores */}
                 {/* Only show scores if editing or status is not 'Scheduled' */}
                 {(isEditing || currentMatch.status !== 'Scheduled') && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-700 pt-4 mt-4">
                         <div>
                            <label htmlFor="home_team_score" className="block text-sm font-medium text-gray-300">Home Score</label>
                            <input type="number" name="home_team_score" id="home_team_score" value={currentMatch.home_team_score} onChange={handleInputChange} min="0" placeholder="0" className="mt-1 block w-full input-style"/>
                        </div>
                        <div>
                            <label htmlFor="away_team_score" className="block text-sm font-medium text-gray-300">Away Score</label>
                            <input type="number" name="away_team_score" id="away_team_score" value={currentMatch.away_team_score} onChange={handleInputChange} min="0" placeholder="0" className="mt-1 block w-full input-style"/>
                        </div>
                    </div>
                 )}


              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">Cancel</button>
                <button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50">
                   {loading ? 'Saving...' : (isEditing ? 'Update Match' : 'Schedule Match')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

       {/* Reusing input style helper */}
      <style jsx>{`
        .input-style {
           padding: 0.5rem 0.75rem; background-color: #4A5568; /* gray-700 */ border: 1px solid #718096; /* gray-600 */ border-radius: 0.375rem; /* rounded-md */ color: white; appearance: none; /* Removes default browser styling */
        }
         .date-input-style::-webkit-calendar-picker-indicator { filter: invert(0.8); cursor: pointer; } /* Slightly dimmed white icon */
         select.input-style { background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e"); background-position: right 0.5rem center; background-repeat: no-repeat; background-size: 1.5em 1.5em; padding-right: 2.5rem; }
      `}</style>
    </>
  );
}

// Apply AdminLayout
AdminMatchesPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};