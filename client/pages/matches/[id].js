// This is your dynamic match centre page: /client/pages/matches/[id].js

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';
import { MapPin, Calendar, Goal, RectangleVertical, ArrowRightLeft } from 'lucide-react'; // Icons for events

// Helper function to get event icon
const getEventIcon = (eventType) => {
    switch (eventType) {
        case 'Goal': return <Goal size={16} className="text-green-400 mr-2" />;
        case 'Yellow Card': return <RectangleVertical size={16} className="text-yellow-400 mr-2 fill-yellow-400" />;
        case 'Red Card': return <RectangleVertical size={16} className="text-red-500 mr-2 fill-red-500" />;
        case 'Substitution': return <ArrowRightLeft size={16} className="text-blue-400 mr-2" />;
        default: return null;
    }
};

export default function MatchDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  const [matchDetails, setMatchDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data when the 'id' is available
  useEffect(() => {
    if (id) {
      async function fetchMatchDetails() {
        setLoading(true);
        setError(null);
        try {
          const response = await axios.get(`http://localhost:5000/api/matches/${id}/details`);
          setMatchDetails(response.data);
          setLoading(false);
        } catch (err) {
          console.error(`Error fetching details for match ${id}:`, err);
          if (err.response && err.response.status === 404) {
             setError('Match not found.');
          } else {
             setError(err.message || 'Failed to fetch match details');
          }
          setLoading(false);
        }
      }
      fetchMatchDetails();
    }
  }, [id]); // Re-run if id changes

  // Loading State
  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-8 text-center">Loading match details...</div>;
  }

  // Error State
  if (error) {
     return (
         <div className="max-w-7xl mx-auto px-4 py-8 text-center text-red-500">
            Error: {error} <Link href="/matches" className="text-blue-400 underline ml-2">Back to Matches</Link>
         </div>
     );
  }

  // Data not found
  if (!matchDetails) {
    return <div className="max-w-7xl mx-auto px-4 py-8 text-center">Match data not available.</div>;
  }

   // Helper to format date and time
  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', { 
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', 
        hour: 'numeric', minute: '2-digit', hour12: true 
    });
  };

  // Display the match details
  return (
    <>
      <Head>
        <title>{matchDetails.home_team_short_name} vs {matchDetails.away_team_short_name} | Match Centre | IFL</title>
      </Head>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Match Header: Scoreboard */}
        <div className="bg-gray-800 rounded-lg shadow-lg p-6 mb-8 text-center">
          <div className="flex justify-around items-center mb-4">
            {/* Home Team */}
            <div className="flex flex-col items-center w-1/3">
              <img src={matchDetails.home_logo || 'https://placehold.co/80x80/cccccc/ffffff?text=?'} alt={matchDetails.home_team_name} className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover mb-2"/>
              <span className="text-lg font-bold">{matchDetails.home_team_name}</span>
            </div>
            {/* Score / Status */}
            <div className="w-1/3">
               {matchDetails.status === 'Full-Time' ? (
                 <div className="text-4xl md:text-6xl font-bold">{matchDetails.home_team_score} - {matchDetails.away_team_score}</div>
               ) : (
                 <div className="text-3xl md:text-5xl font-bold text-gray-500">vs</div>
               )}
               <div className={`text-xs font-semibold mt-1 px-2 py-0.5 rounded ${matchDetails.status === 'Full-Time' ? 'bg-red-600' : 'bg-gray-600'}`}>
                 {matchDetails.status}
               </div>
            </div>
            {/* Away Team */}
            <div className="flex flex-col items-center w-1/3">
              <img src={matchDetails.away_logo || 'https://placehold.co/80x80/cccccc/ffffff?text=?'} alt={matchDetails.away_team_name} className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover mb-2"/>
              <span className="text-lg font-bold">{matchDetails.away_team_name}</span>
            </div>
          </div>
          {/* Match Meta Info */}
          <div className="text-sm text-gray-400 border-t border-gray-700 pt-4 mt-4">
            <span className="mr-4"><Calendar size={14} className="inline mr-1"/> {formatDateTime(matchDetails.match_datetime)}</span>
            {matchDetails.venue_name && <span><MapPin size={14} className="inline mr-1"/> {matchDetails.venue_name}, {matchDetails.venue_city}</span>}
          </div>
        </div>

        {/* Match Events Timeline */}
        <h2 className="text-2xl font-bold mb-4">Match Timeline</h2>
        {matchDetails.events && matchDetails.events.length > 0 ? (
          <div className="bg-gray-800 rounded-lg shadow-md p-6 space-y-4">
            {matchDetails.events.map((event) => (
              <div key={event.event_id} className="flex items-center text-sm">
                 <span className="font-bold w-12 text-right mr-4">{event.minute_of_match}'</span>
                 {getEventIcon(event.event_type)}
                 <span className="font-semibold">{event.player_name} ({event.team_short_name})</span>
                 {event.event_type === 'Goal' && event.assisted_by_player_name && (
                   <span className="text-gray-400 ml-2">(Assist: {event.assisted_by_player_name})</span>
                 )}
                 {/* Add more details for subs later if needed */}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 bg-gray-800 rounded-lg shadow-md p-6">No key events recorded for this match.</p>
        )}

        {/* We can add Lineups, Stats sections here later */}

      </div>
    </>
  );
}