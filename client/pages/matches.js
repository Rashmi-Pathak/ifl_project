// This is your new page: /client/pages/matches.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';
import { Calendar, MapPin } from 'lucide-react'; // Icons

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from our new API endpoint
  useEffect(() => {
    async function fetchMatches() {
      try {
        const response = await axios.get('http://localhost:5000/api/matches');
        setMatches(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching matches:", err);
        setError(err.message || 'Failed to fetch matches');
        setLoading(false);
      }
    }
    fetchMatches();
  }, []); // Run once on page load

  // Helper to format date and time
  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    const optionsDate = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const optionsTime = { hour: 'numeric', minute: '2-digit', hour12: true };
    return {
      date: date.toLocaleDateString('en-US', optionsDate),
      time: date.toLocaleTimeString('en-US', optionsTime)
    };
  };

  return (
    <>
      <Head>
        <title>Fixtures & Results | IFL</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-blue-400">
          Fixtures & Results - 2025 Season
        </h1>

        {/* Filters (Placeholder for now) */}
        <div className="mb-6 p-4 bg-gray-800 rounded-lg flex flex-wrap gap-4">
          <select className="bg-gray-700 p-2 rounded text-sm">
            <option>All Teams</option>
            {/* Populate options later */}
          </select>
          <select className="bg-gray-700 p-2 rounded text-sm">
            <option>All Venues</option>
            {/* Populate options later */}
          </select>
          <select className="bg-gray-700 p-2 rounded text-sm">
            <option>Season 2025</option>
            {/* Populate options later */}
          </select>
        </div>

        {/* Loading and Error States */}
        {loading && <p className="text-center text-gray-400">Loading matches...</p>}
        {error && <p className="text-center text-red-500">Error: {error}</p>}

        {/* Matches List */}
        {!loading && !error && matches.length > 0 && (
          <div className="space-y-4">
            {matches.map((match) => {
              const { date, time } = formatDateTime(match.match_datetime);
              return (
                <div key={match.match_id} className="bg-gray-800 rounded-lg shadow-md p-4 flex flex-col md:flex-row items-center justify-between hover:bg-gray-750 transition duration-200">

                  {/* Match Info */}
                  <div className="w-full md:w-2/5 flex items-center justify-between md:justify-start mb-4 md:mb-0">
                    {/* Home Team */}
                    <div className="flex items-center text-right md:w-2/5 order-1">
                      <span className="font-semibold mr-2 hidden md:inline">{match.home_team_name}</span>
                      <span className="font-semibold mr-2 md:hidden">{match.home_team_short_name}</span>
                      <img src={match.home_logo || 'https://placehold.co/40x40/cccccc/ffffff?text=?'} alt={match.home_team_name} className="w-8 h-8 rounded-full object-cover"/>
                    </div>

                    {/* Score / VS */}
                    <div className="px-4 text-center order-2">
                      {match.status === 'Full-Time' ? (
                        <span className="text-xl font-bold">{match.home_team_score} - {match.away_team_score}</span>
                      ) : (
                        <span className="text-lg font-bold text-gray-500">vs</span>
                      )}
                    </div>

                    {/* Away Team */}
                    <div className="flex items-center md:w-2/5 order-3">
                       <img src={match.away_logo || 'https://placehold.co/40x40/cccccc/ffffff?text=?'} alt={match.away_team_name} className="w-8 h-8 rounded-full object-cover"/>
                      <span className="font-semibold ml-2 hidden md:inline">{match.away_team_name}</span>
                       <span className="font-semibold ml-2 md:hidden">{match.away_team_short_name}</span>
                    </div>
                  </div>

                  {/* Date, Time & Venue Info */}
                  <div className="text-center text-xs text-gray-400 md:w-1/5 mb-4 md:mb-0">
                    <div><Calendar size={12} className="inline mr-1"/>{date}</div>
                    <div>{time}</div>
                    {match.venue_name && <div><MapPin size={12} className="inline mr-1"/>{match.venue_name}, {match.venue_city}</div>}
                  </div>

                  {/* Match Centre Button */}
                  <div className="md:w-1/5 text-center">
                    <Link href={`/matches/${match.match_id}`} className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-4 rounded transition duration-300">
                      Match Centre
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Message if no matches found */}
        {!loading && !error && matches.length === 0 && (
          <p className="text-center text-gray-500">No matches found for this season.</p>
        )}
      </div>
    </>
  );
}