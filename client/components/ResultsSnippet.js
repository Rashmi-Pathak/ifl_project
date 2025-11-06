// This is your updated component: /client/components/ResultsSnippet.js
// Now fetching real data!

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';

export default function ResultsSnippet() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch data from our new API endpoint
  useEffect(() => {
    async function fetchLatestResults() {
      try {
        const response = await axios.get('http://localhost:5000/api/matches/latest-results');
        setMatches(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching latest results:", err);
        setLoading(false); // Make sure loading stops even on error
      }
    }

    fetchLatestResults(); // Call the function
  }, []); // Empty array means run once on mount

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Section Title */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Results</h2>
        <Link href="/matches" className="text-sm font-semibold text-blue-400 hover:underline">
          All Results
        </Link>
      </div>

      {/* Loading state */}
      {loading && <p>Loading results...</p>}

      {/* Slider Container */}
      {/* Only render Swiper if we have matches */}
      {!loading && matches.length > 0 && (
        <div className="relative">
          <Swiper
            modules={[Navigation]}
            spaceBetween={16}
            slidesPerView={1.2} // Show a peek of the next slide on mobile
            navigation={{
              nextEl: '.swiper-button-next-results',
              prevEl: '.swiper-button-prev-results',
            }}
            breakpoints={{
              640: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 4 },
            }}
            className="w-full"
          >
            {matches.map((match) => (
              <SwiperSlide key={match.match_id}>
                <div className="bg-gray-800 rounded-lg p-4 text-center shadow-lg h-full flex flex-col justify-between min-h-[180px]"> {/* Added min-height */}
                  <div className="text-xs text-gray-400 mb-2">{match.status}</div>
                  <div className="flex items-center justify-around mb-2 flex-grow"> {/* Added flex-grow */}
                    {/* Home Team */}
                    <div className="flex flex-col items-center w-1/3">
                      <img 
                         src={match.home_logo || 'https://placehold.co/50x50/cccccc/ffffff?text=?'} // Fallback logo
                         alt={match.home_team_short_name} 
                         className="w-10 h-10 mb-1 rounded-full object-cover" // Added rounded-full
                       />
                      <span className="text-sm font-bold">{match.home_team_short_name}</span>
                    </div>
                    {/* Score */}
                    <div className="text-2xl font-bold">
                      {match.home_team_score} - {match.away_team_score}
                    </div>
                    {/* Away Team */}
                    <div className="flex flex-col items-center w-1/3">
                       <img 
                         src={match.away_logo || 'https://placehold.co/50x50/cccccc/ffffff?text=?'} // Fallback logo
                         alt={match.away_team_short_name} 
                         className="w-10 h-10 mb-1 rounded-full object-cover" // Added rounded-full
                       />
                      <span className="text-sm font-bold">{match.away_team_short_name}</span>
                    </div>
                  </div>
                  {/* Link to Match Centre */}
                  <Link href={`/matches/${match.match_id}`} className="mt-auto inline-block bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-4 rounded transition duration-300">
                    Match Centre
                  </Link>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Custom Navigation (hidden on mobile) */}
          <div className="hidden md:block">
            <div className="swiper-button-prev-results absolute top-1/2 -left-4 -translate-y-1/2 z-10 p-2 bg-gray-800 rounded-full cursor-pointer hover:bg-blue-600">
              <ChevronLeft size={24} />
            </div>
            <div className="swiper-button-next-results absolute top-1/2 -right-4 -translate-y-1/2 z-10 p-2 bg-gray-800 rounded-full cursor-pointer hover:bg-blue-600">
              <ChevronRight size={24} />
            </div>
          </div>
        </div>
      )}
      {/* Show message if no matches found */}
       {!loading && matches.length === 0 && (
         <p className="text-center text-gray-500">No recent results found.</p>
       )}
    </div>
  );
}