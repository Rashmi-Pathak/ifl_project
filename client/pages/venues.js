// Page: /client/pages/venues.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import { MapPin, Users } from 'lucide-react';

// REMOVED: getAuthHeaders is no longer needed on this public page

export default function VenuesPage() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchVenues() {
      try {
        // --- NEW PUBLIC API CALL ---
        const response = await axios.get('http://localhost:5000/api/public/venues');
        // ---------------------------
        setVenues(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching venues:", err);
        setError("Failed to load venues. Network or server error.");
        setLoading(false);
      }
    }
    fetchVenues();
  }, []);

  return (
    <>
      <Head>
        <title>Stadiums & Venues | IFL</title>
      </Head>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-blue-400">
          IFL Stadiums & Venues
        </h1>

        {loading && <p className="text-center text-gray-400">Loading stadium data...</p>}
        {error && <p className="text-center text-red-500">{error}</p>}

        {!loading && !error && venues.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venues.map((venue) => (
              <div key={venue.venue_id} className="bg-gray-800 rounded-lg shadow-xl p-6 transition duration-300 hover:shadow-blue-500/30">
                <MapPin size={24} className="text-blue-400 mb-2" />
                <h2 className="text-xl font-bold mb-2">{venue.name}</h2>
                <p className="text-gray-400 mb-4">{venue.city}</p>
                {venue.capacity && (
                  <div className="flex items-center text-sm text-gray-300">
                    <Users size={16} className="mr-2" />
                    Capacity: {venue.capacity.toLocaleString()}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {/* Note that we don't have venue data yet, so the list will likely be empty. */}
        {!loading && !error && venues.length === 0 && (
           <p className="text-gray-500 text-center">No venues have been added to the database yet. Add some in the Admin Panel!</p>
        )}
      </div>
    </>
  );
}