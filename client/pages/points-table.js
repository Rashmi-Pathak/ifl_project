// This is your new page: /client/pages/points-table.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head'; // To set the page title

export default function PointsTablePage() {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from our existing API endpoint
  useEffect(() => {
    async function fetchStandings() {
      try {
        const response = await axios.get('http://localhost:5000/api/standings');
        setStandings(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching standings:", err);
        setError(err.message || 'Failed to fetch standings');
        setLoading(false);
      }
    }
    fetchStandings();
  }, []); // Run once on page load

  // Helper function to render recent form icons (W/D/L)
  const renderRecentForm = (team) => {
    // We don't have recent form data from the API yet, 
    // so we'll use placeholders for now.
    // We can add this logic to the API later.
    const form = ['W', 'D', 'W', 'L', 'W']; // Placeholder
    return (
      <div className="flex space-x-1">
        {form.map((result, index) => (
          <span 
            key={index} 
            className={`w-4 h-4 rounded-full text-xs font-bold flex items-center justify-center ${
              result === 'W' ? 'bg-green-500' : result === 'D' ? 'bg-gray-500' : 'bg-red-500'
            }`}
          >
            {result}
          </span>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Set the page title in the browser tab */}
      <Head>
        <title>Points Table | IFL</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-blue-400">
          IFL Points Table - 2025 Season
        </h1>

        {/* Loading and Error States */}
        {loading && <p className="text-center text-gray-400">Loading standings...</p>}
        {error && <p className="text-center text-red-500">Error: {error}</p>}

        {/* The Table */}
        {!loading && !error && standings.length > 0 && (
          <div className="overflow-x-auto bg-gray-800 rounded-lg shadow-lg">
            <table className="min-w-full divide-y divide-gray-700">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Pos</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Team</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">P</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">W</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">D</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">L</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">GF</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">GA</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">GD</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">Pts</th>
                  {/* <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Form</th> */}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {standings.map((team, index) => (
                  <tr key={team.team_id} className="hover:bg-gray-750">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">{index + 1}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center">
                        <img 
                          src={team.logo_url || 'https://placehold.co/30x30/cccccc/ffffff?text=?'} 
                          alt={team.team_name} 
                          className="w-6 h-6 mr-3 rounded-full object-cover" 
                        />
                        {team.team_name}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{team.played}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{team.wins}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{team.draws}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{team.losses}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{team.goals_for}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{team.goals_against}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{team.goal_difference}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-center">{team.points}</td>
                    {/* <td className="px-4 py-3 whitespace-nowrap text-sm">{renderRecentForm(team)}</td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Message if no standings found */}
        {!loading && !error && standings.length === 0 && (
          <p className="text-center text-gray-500">Standings are not available yet.</p>
        )}
      </div>
    </>
  );
}