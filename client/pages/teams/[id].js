// This is your dynamic team page: /client/pages/teams/[id].js

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router'; // Hook to get the ID from the URL
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';
import { MapPin, Users } from 'lucide-react'; // Icons

export default function TeamDetailPage() {
  const router = useRouter();
  const { id } = router.query; // Get the 'id' from the URL (e.g., /teams/1 -> id = '1')

  const [teamDetails, setTeamDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data when the 'id' from the router is available
  useEffect(() => {
    // Only fetch if the id is available in the router query
    if (id) { 
      async function fetchTeamDetails() {
        setLoading(true); // Reset loading state for navigation
        setError(null);
        try {
          const response = await axios.get(`http://localhost:5000/api/teams/${id}/details`);
          setTeamDetails(response.data);
          setLoading(false);
        } catch (err) {
          console.error(`Error fetching details for team ${id}:`, err);
          // Handle 404 specifically
          if (err.response && err.response.status === 404) {
             setError('Team not found.');
          } else {
             setError(err.message || 'Failed to fetch team details');
          }
          setLoading(false);
        }
      }
      fetchTeamDetails();
    }
  }, [id]); // Re-run this effect if the 'id' changes

  // Display loading state
  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-8 text-center">Loading team details...</div>;
  }

  // Display error state (including 404)
  if (error) {
     return (
         <div className="max-w-7xl mx-auto px-4 py-8 text-center text-red-500">
            Error: {error} <Link href="/teams" className="text-blue-400 underline ml-2">Back to Teams</Link>
         </div>
     );
  }

  // Display Team Not Found if data is null after loading (should be caught by error state now)
  if (!teamDetails) {
    return <div className="max-w-7xl mx-auto px-4 py-8 text-center">Team data not available.</div>;
  }

  // Display the team details
  return (
    <>
      <Head>
        {/* Set page title dynamically */}
        <title>{teamDetails.name} | Teams | IFL</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Team Header */}
        <div className="flex flex-col md:flex-row items-center mb-8 p-6 bg-gray-800 rounded-lg shadow-lg">
          <img 
            src={teamDetails.logo_url || 'https://placehold.co/150x150/cccccc/ffffff?text=?'} 
            alt={`${teamDetails.name} Logo`}
            className="w-32 h-32 rounded-full object-contain mb-4 md:mb-0 md:mr-6 border-4 border-gray-700" 
          />
          <div>
            <h1 className="text-4xl font-bold text-center md:text-left">{teamDetails.name}</h1>
            <p className="text-lg text-gray-400 text-center md:text-left">({teamDetails.short_name})</p>
            {teamDetails.venue_name && (
              <p className="text-sm text-gray-500 mt-2 text-center md:text-left">
                <MapPin size={14} className="inline mr-1"/> 
                {teamDetails.venue_name}, {teamDetails.venue_city}
              </p>
            )}
          </div>
        </div>

        {/* Squad Section */}
        <h2 className="text-2xl font-bold mb-4 flex items-center">
           <Users size={24} className="mr-2 text-blue-400"/> Squad List
        </h2>

        {teamDetails.players && teamDetails.players.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {teamDetails.players.map((player) => (
              <div key={player.player_id} className="bg-gray-800 rounded-lg shadow-md p-4 text-center group transition duration-300 hover:bg-gray-750">
                 <img 
                   src={player.photo_url || 'https://placehold.co/100x100/cccccc/ffffff?text=?'} 
                   alt={player.name}
                   className="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2 border-gray-700" 
                 />
                 <div className="text-lg font-semibold">{player.name}</div>
                 <div className="text-sm text-blue-400">{player.position}</div>
                 {player.jersey_number && <div className="text-xl font-bold text-gray-500 mt-1">#{player.jersey_number}</div>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No players found for this team yet.</p>
        )}

        {/* We can add Team News, Fixtures sections here later */}

      </div>
    </>
  );
}