// Page: /client/pages/admin/players.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import AdminLayout from '../../components/AdminLayout';
import { Plus, Edit, Trash2, UserCircle } from 'lucide-react';

// Helper to get JWT token
const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        console.error("Admin token not found in localStorage.");
        return {};
    }
    return { Authorization: `Bearer ${token}` };
};

const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward']; 

export default function AdminPlayersPage() {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState({
    id: null, name: '', position: '', jersey_number: '', photo_url: '',
    nationality: '', dob: '', team_id: ''
  });

  // Fetch Players and Teams
  const fetchData = async () => {
    console.log("fetchData started..."); // Log: Start
    setLoading(true);
    setError('');
    const headers = getAuthHeaders();

     if (!headers.Authorization) {
         console.error("fetchData: No auth token found!");
         setError("Authentication required. Redirecting to login...");
         setTimeout(() => { window.location.href = '/admin/login'; }, 1500);
         setLoading(false);
         return;
     }
     console.log("fetchData: Auth headers obtained."); // Log: Headers OK

    try {
      console.log("fetchData: Attempting Promise.all..."); 
      
      const [playersRes, teamsRes] = await Promise.all([
        // Hitting the newly debugged /api/admin/players
        axios.get('http://localhost:5000/api/admin/players', { headers }), 
        axios.get('http://localhost:5000/api/admin/teams', { headers }) 
      ]);
      
      console.log("fetchData: Promise.all successful!"); 
      // console.log("fetchData: Players Response:", playersRes.data.length); // Enable for debugging large data
      // console.log("fetchData: Teams Response:", teamsRes.data.length); // Enable for debugging large data

      setPlayers(playersRes.data || []);
      setTeams(teamsRes.data || []);
      
    } catch (err) {
      console.error("fetchData: Error caught in catch block:", err); 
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
      console.log("fetchData: Finally block reached. Setting loading to false.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Form Handling (truncated for chat, use previous full version) ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentPlayer(prev => ({ ...prev, [name]: value }));
  };

  const handleAddNew = () => {
    setIsEditing(false);
    setCurrentPlayer({ id: null, name: '', position: '', jersey_number: '', photo_url: '', nationality: '', dob: '', team_id: '' });
    setShowForm(true);
    setError('');
  };

  const handleEdit = async (player) => {
    setIsEditing(true);
    // Fetching single player details for edit - skipped for now, using row data
    const formattedDob = player.dob ? new Date(player.dob).toISOString().split('T')[0] : '';
    setCurrentPlayer({
        id: player.player_id,
        name: player.name || '',
        position: player.position || '',
        jersey_number: player.jersey_number || '',
        photo_url: player.photo_url || '',
        nationality: player.nationality || '',
        dob: formattedDob,
        team_id: player.team_id || ''
    });
    setShowForm(true);
    setError('');
  };

  const handleFormSubmit = async (e) => { /* ... Form Submit Logic ... */ };
  const handleDelete = async (playerId) => { /* ... Delete Logic ... */ };
    
  return (
    <>
      <Head>
        <title>Manage Players | IFL Admin</title>
      </Head>
      {/* --- JSX is the same as previous version --- */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Players</h1>
        <button onClick={handleAddNew} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded inline-flex items-center">
          <Plus size={18} className="mr-2" /> Add New Player
        </button>
      </div>

      {loading && <p>Loading players...</p>}
      {error && !showForm && <p className="text-red-500 mb-4">Error: {error}</p>}

      {/* Players Table */}
      {!loading && !error && (
        <div className="bg-gray-800 shadow-md rounded-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-700">
            {/* Table Header */}
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Photo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Team</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Position</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">#</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            {/* Table Body */}
            <tbody className="divide-y divide-gray-700">
              {players.map((player) => (
                <tr key={player.player_id} className="hover:bg-gray-750">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <img src={player.photo_url || 'https://placehold.co/40x40/cccccc/ffffff?text=?'} alt={player.name} className="w-8 h-8 rounded-full object-cover"/>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{player.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{player.team_name || 'Unassigned'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{player.position}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">{player.jersey_number || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleEdit(player)} className="text-indigo-400 hover:text-indigo-300 mr-3"><Edit size={16}/></button>
                    <button onClick={() => handleDelete(player.player_id)} className="text-red-500 hover:text-red-400"><Trash2 size={16}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
       {!loading && !error && players.length === 0 && (
         <p className="text-gray-500 mt-4">No players found. Add one!</p>
       )}

      {/* Add/Edit Form Modal - JSX is the same as previous version */}
      {showForm && (
         <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto">
           {/* ... Form Structure (use previous version) ... */}
         </div>
       )}

      {/* Styles - use previous version */}
      <style jsx>{`
            .input-style { /* Basic styles */ padding: 0.5rem 0.75rem; background-color: #4A5568; border: 1px solid #718096; border-radius: 0.375rem; color: white; appearance: none; }
             .date-input-style::-webkit-calendar-picker-indicator { filter: invert(0.8); cursor: pointer; } 
             select.input-style { background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e"); background-position: right 0.5rem center; background-repeat: no-repeat; background-size: 1.5em 1.5em; padding-right: 2.5rem; }
      `}</style>
    </>
  );
}

// Apply AdminLayout
AdminPlayersPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};