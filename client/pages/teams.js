// This is your new page: /client/pages/teams.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react'; // Icon for the link

export default function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from our existing /api/teams endpoint
  useEffect(() => {
    async function fetchTeams() {
      try {
        const response = await axios.get('http://localhost:5000/api/teams');
        setTeams(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching teams:", err);
        setError(err.message || 'Failed to fetch teams');
        setLoading(false);
      }
    }
    fetchTeams();
  }, []); // Run once on page load

  return (
    <>
      <Head>
        <title>Teams | IFL</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-blue-400">
          IFL Teams - 2025 Season
        </h1>

        {/* Loading and Error States */}
        {loading && <p className="text-center text-gray-400">Loading teams...</p>}
        {error && <p className="text-center text-red-500">Error: {error}</p>}

        {/* Teams Grid */}
        {!loading && !error && teams.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {teams.map((team) => (
              // Link each card to a future team detail page
              <Link 
                href={`/teams/${team.team_id}`} // We'll build this page later
                key={team.team_id}
                className="bg-gray-800 rounded-lg shadow-lg overflow-hidden group transition duration-300 hover:shadow-blue-500/30 hover:-translate-y-1"
              >
                {/* Team Logo */}
                <div className="w-full h-48 bg-gray-700 flex items-center justify-center">
                  <img 
                    src={team.logo_url || 'https://placehold.co/150x150/cccccc/ffffff?text=?'} 
                    alt={`${team.name} Logo`}
                    className="w-24 h-24 object-contain" 
                  />
                </div>
                
                {/* Team Info */}
                <div className="p-4 text-center">
                  <h2 className="text-lg font-bold truncate">{team.name}</h2>
                  <p className="text-sm text-gray-400">({team.short_name})</p>
                  
                  {/* View Team Button (appears on hover) */}
                   <span className="mt-3 inline-flex items-center text-xs font-semibold text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                     View Team <ExternalLink size={12} className="ml-1" />
                   </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Message if no teams found */}
        {!loading && !error && teams.length === 0 && (
          <p className="text-center text-gray-500">No teams found.</p>
        )}
      </div>
    </>
  );
}