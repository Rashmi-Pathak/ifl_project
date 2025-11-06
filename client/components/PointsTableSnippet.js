// This is your new component: /client/components/PointsTableSnippet.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';

export default function PointsTableSnippet() {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch data from our new API
  useEffect(() => {
    async function fetchStandings() {
      try {
        const response = await axios.get('http://localhost:5000/api/standings');
        setStandings(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching standings:", err);
        setLoading(false);
      }
    }
    fetchStandings();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Section Title */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Points Table</h2>
        <Link href="/points-table" className="text-sm font-semibold text-blue-400 hover:underline">
          Full Table
        </Link>
      </div>

      {/* Loading state */}
      {loading && <p>Loading standings...</p>}

      {/* Slider Container */}
      <div className="relative">
        <Swiper
          modules={[Navigation]}
          spaceBetween={16}
          slidesPerView={2} // Start with 2 on mobile
          navigation={{
            nextEl: '.swiper-button-next-table',
            prevEl: '.swiper-button-prev-table',
          }}
          // Responsive breakpoints
          breakpoints={{
            640: { slidesPerView: 3 },
            768: { slidesPerView: 4 },
            1024: { slidesPerView: 5 },
          }}
          className="w-full"
        >
          {/* We map over the standings data */}
          {standings.map((team, index) => (
            <SwiperSlide key={team.team_id}>
              <div className="bg-gray-800 rounded-lg p-4 text-center">
                {/* Position */}
                <div className="text-2xl font-bold text-gray-400 mb-2">{index + 1}</div>

                {/* Team Logo */}
                <img 
                  src={team.logo_url} 
                  alt={team.team_name} 
                  className="w-16 h-16 mx-auto rounded-full object-cover border-2 border-gray-700" 
                />

                {/* Team Name */}
                <h3 className="text-sm font-bold mt-2 truncate">{team.short_name}</h3>

                {/* Stats Grid */}
                <div className="grid grid-cols-3 gap-1 text-xs mt-3">
                  <div className="bg-gray-700 p-1 rounded">
                    <div className="font-bold">{team.played}</div>
                    <div className="text-gray-400">P</div>
                  </div>
                  <div className="bg-gray-700 p-1 rounded">
                    <div className="font-bold">{team.goal_difference}</div>
                    <div className="text-gray-400">GD</div>
                  </div>
                  <div className="bg-gray-700 p-1 rounded">
                    <div className="font-bold">{team.points}</div>
                    <div className="text-gray-400">Pts</div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Custom Navigation (hidden on mobile) */}
        <div className="hidden md:block">
          <div className="swiper-button-prev-table absolute top-1/2 -left-4 -translate-y-1/2 z-10 p-2 bg-gray-800 rounded-full cursor-pointer hover:bg-blue-600">
            <ChevronLeft size={24} />
          </div>
          <div className="swiper-button-next-table absolute top-1/2 -right-4 -translate-y-1/2 z-10 p-2 bg-gray-800 rounded-full cursor-pointer hover:bg-blue-600">
            <ChevronRight size={24} />
          </div>
        </div>
      </div>
    </div>
  );
}