// This is your new component: /client/components/TopPerformers.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Award, Footprints } from 'lucide-react';

// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';

// A reusable slide component
const PerformerSlide = ({ title, icon, player, value, valueLabel }) => {
  if (!player) return null; // Don't render a slide if there's no data

  return (
    <div className="flex flex-col md:flex-row items-center justify-center p-8 text-white">
      {/* Player Image */}
      <img 
        src={player.photo_url} 
        alt={player.name}
        className="w-48 h-48 md:w-64 md:h-64 object-cover rounded-full border-4 border-blue-400"
      />

      {/* Player Info */}
      <div className="md:ml-12 text-center md:text-left mt-4 md:mt-0">
        <div className="flex items-center justify-center md:justify-start text-blue-300 font-semibold">
          {icon}
          <span className="ml-2 uppercase">{title}</span>
        </div>

        <div className="text-6xl md:text-8xl font-bold my-2">{value}</div>
        <div className="text-lg text-gray-400 -mt-2 mb-4">{valueLabel}</div>

        <div className="text-3xl font-bold">{player.name}</div>
        <div className="text-xl text-gray-300">{player.team_short_name}</div>
      </div>
    </div>
  );
};

export default function TopPerformers() {
  const [performers, setPerformers] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPerformers() {
      try {
        const response = await axios.get('http://localhost:5000/api/stats/top-performers');
        setPerformers(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching performers:", err);
        setLoading(false);
      }
    }
    fetchPerformers();
  }, []);

  return (
    // This is the dark blue background section
    <div className="bg-gradient-to-r from-blue-900 to-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Title */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">Top Performers</h2>
          <Link href="/stats" className="text-sm font-semibold text-blue-300 hover:underline">
            Full Leaderboard
          </Link>
        </div>

        {/* Loading state */}
        {loading && <p className="text-center text-white">Loading performers...</p>}

        {/* Slider Container */}
        {performers && (
          <div className="relative">
            <Swiper
              modules={[Navigation]}
              spaceBetween={0}
              slidesPerView={1}
              loop={true}
              navigation={{
                nextEl: '.swiper-button-next-performers',
                prevEl: '.swiper-button-prev-performers',
              }}
              className="w-full"
            >
              {/* Slide 1: Golden Boot */}
              <SwiperSlide>
                <PerformerSlide 
                  title="Golden Boot"
                  icon={<Award size={20} />}
                  player={performers.goldenBoot}
                  value={performers.goldenBoot?.total_goals}
                  valueLabel="Goals"
                />
              </SwiperSlide>

              {/* Slide 2: Top Playmaker */}
              <SwiperSlide>
                <PerformerSlide 
                  title="Top Playmaker"
                  icon={<Footprints size={20} />}
                  player={performers.topPlaymaker}
                  value={performers.topPlaymaker?.total_assists}
                  valueLabel="Assists"
                />
              </SwiperSlide>

              {/* We can add more slides here later (e.g., Golden Glove) */}

            </Swiper>

            {/* Custom Navigation */}
            <div className="swiper-button-prev-performers absolute top-1/2 left-0 -translate-y-1/2 z-10 p-2 text-white bg-white bg-opacity-10 rounded-full cursor-pointer hover:bg-opacity-30">
              <ChevronLeft size={24} />
            </div>
            <div className="swiper-button-next-performers absolute top-1/2 right-0 -translate-y-1/2 z-10 p-2 text-white bg-white bg-opacity-10 rounded-full cursor-pointer hover:bg-opacity-30">
              <ChevronRight size={24} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}