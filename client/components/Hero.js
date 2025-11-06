// This is your updated Hero component: /client/components/Hero.js
// --- OPACITY IS NOW 50/50 ---

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

export default function Hero() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLatestVideos() {
      try {
        const response = await axios.get('http://localhost:5000/api/videos/latest');
        setVideos(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching latest videos:", err);
        setLoading(false);
      }
    }
    fetchLatestVideos();
  }, []); 

  if (loading) {
    return (
      <div className="relative w-full h-[30rem] bg-gray-800 flex items-center justify-center">
        <p className="text-white">Loading Slider...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[30rem] bg-gray-900 text-white">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={0}
        slidesPerView={1}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        pagination={{
          clickable: true,
          renderBullet: function (index, className) {
            return '<span class="' + className + ' bg-white opacity-50 w-2 h-2 rounded-full mx-1"></span>';
          },
        }}
        navigation={{
          nextEl: '.swiper-button-next',
          prevEl: '.swiper-button-prev',
        }}
        className="w-full h-full"
      >
        {videos.map((video) => (
          <SwiperSlide key={video.video_id}>
            <div className="relative w-full h-full">
              {/* [CHANGED] Thumbnail is now 50% visible */}
              <img
                src={video.thumbnail_url}
                alt={video.title}
                className="w-full h-full object-cover opacity-50"
              />
              
              {/* [CHANGED] Dark overlay is now 50% visible */}
              <div className="absolute inset-0 bg-black opacity-50"></div>

              {/* Content */}
              <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12 z-10">
                <span className="text-sm font-semibold text-blue-300 uppercase">
                  {video.category}
                </span>
                
                <h1 className="text-3xl md:text-5xl font-bold my-4 leading-tight">
                  {video.title}
                </h1>

                <div className="flex items-center space-x-4">
                  <a 
                    href={video.embed_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300"
                  >
                    <Play size={20} className="mr-2 fill-white" />
                    Play
                  </a>
                  <span className="text-gray-300">
                    {new Date(video.published_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: '2-digit',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Navigation Arrows */}
      <div className="swiper-button-prev absolute top-1/2 left-4 -translate-y-1/2 z-20 p-2 bg-black bg-opacity-30 rounded-full cursor-pointer hover:bg-opacity-50">
        <ChevronLeft size={24} />
      </div>
      <div className="swiper-button-next absolute top-1/2 right-4 -translate-y-1/2 z-20 p-2 bg-black bg-opacity-30 rounded-full cursor-pointer hover:bg-opacity-50">
        <ChevronRight size={24} />
      </div>
    </div>
  );
}