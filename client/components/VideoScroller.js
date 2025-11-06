// This is your new component: /client/components/VideoScroller.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';

// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';
// We only need the Navigation module for this one
import { Navigation } from 'swiper/modules';

// NOTE: We don't need to import the CSS here! 
// We already did that in _app.js, so it's loaded globally.

export default function VideoScroller() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  // We are re-using the same API endpoint as the Hero slider!
  useEffect(() => {
    async function fetchVideos() {
      try {
        const response = await axios.get('http://localhost:5000/api/videos/latest');
        setVideos(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching videos:", err);
        setLoading(false);
      }
    }
    fetchVideos();
  }, []);

  // Custom Swiper navigation arrows
  const PrevArrow = ({ id }) => (
    <div className={`swiper-button-prev-${id} absolute top-1/2 -left-4 -translate-y-1/2 z-10 p-2 bg-gray-800 rounded-full cursor-pointer hover:bg-blue-600`}>
      <ChevronLeft size={24} />
    </div>
  );
  const NextArrow = ({ id }) => (
    <div className={`swiper-button-next-${id} absolute top-1/2 -right-4 -translate-y-1/2 z-10 p-2 bg-gray-800 rounded-full cursor-pointer hover:bg-blue-600`}>
      <ChevronRight size={24} />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Section Title */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Magic Moments</h2>
        <a href="/videos" className="text-sm font-semibold text-blue-400 hover:underline">
          See More
        </a>
      </div>

      {/* Loading state */}
      {loading && <p>Loading videos...</p>}

      {/* Slider Container */}
      <div className="relative">
        <Swiper
          modules={[Navigation]}
          spaceBetween={16} // Space between slides
          slidesPerView={2} // Default: 2 slides for mobile
          navigation={{
            nextEl: '.swiper-button-next-magic',
            prevEl: '.swiper-button-prev-magic',
          }}
          // Responsive breakpoints
          breakpoints={{
            // when window width is >= 640px
            640: {
              slidesPerView: 2,
              spaceBetween: 16,
            },
            // when window width is >= 768px
            768: {
              slidesPerView: 3,
              spaceBetween: 20,
            },
            // when window width is >= 1024px
            1024: {
              slidesPerView: 4,
              spaceBetween: 24,
            },
          }}
          className="w-full"
        >
          {/* We map over the videos and create a card for each */}
          {videos.map((video) => (
            <SwiperSlide key={video.video_id}>
              <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg group">
                {/* Thumbnail */}
                <a 
                  href={video.embed_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="relative block w-full h-40"
                >
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {/* Play icon overlay */}
                  <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Play size={48} className="text-white fill-white" />
                  </div>
                </a>
                
                {/* Card Content */}
                <div className="p-4">
                  <span className="text-xs font-semibold text-blue-400 uppercase">
                    {video.category}
                  </span>
                  <h3 className="text-sm font-bold mt-1 truncate">
                    {video.title}
                  </h3>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(video.published_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: '2-digit',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
        
        {/* Custom Navigation (hidden on mobile) */}
        <div className="hidden md:block">
          <PrevArrow id="magic" />
          <NextArrow id="magic" />
        </div>
      </div>
    </div>
  );
}