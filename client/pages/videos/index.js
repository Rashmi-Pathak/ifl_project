// This is your main video gallery page: /client/pages/videos/index.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import Head from 'next/head';
import Link from 'next/link';
import { Play } from 'lucide-react'; // Icon

export default function VideoGalleryPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // We'll reuse the /api/videos/latest endpoint for now
  // Later, we could create a dedicated /api/videos endpoint for pagination
  useEffect(() => {
    async function fetchVideos() {
      try {
        const response = await axios.get('http://localhost:5000/api/videos/latest'); // Reusing existing API
        setVideos(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching videos:", err);
        setError(err.message || 'Failed to fetch videos');
        setLoading(false);
      }
    }
    fetchVideos();
  }, []); // Run once on page load

  return (
    <>
      <Head>
        <title>Videos | IFL</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-blue-400">
          Latest Videos
        </h1>

        {/* Category Filters (Placeholder) */}
        <div className="mb-6 flex space-x-2 overflow-x-auto pb-2">
             <button className="bg-blue-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">Latest</button>
             <button className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">Highlights</button>
             <button className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">Interviews</button>
             <button className="bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap">Goal of the Week</button>
        </div>

        {/* Loading and Error States */}
        {loading && <p className="text-center text-gray-400">Loading videos...</p>}
        {error && <p className="text-center text-red-500">Error: {error}</p>}

        {/* Videos Grid */}
        {!loading && !error && videos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {videos.map((video) => (
              <a 
                href={video.embed_url} // Link directly to the YouTube video
                target="_blank" 
                rel="noopener noreferrer"
                key={video.video_id}
                className="bg-gray-800 rounded-lg overflow-hidden shadow-lg group transition duration-300 hover:shadow-blue-500/30"
              >
                {/* Thumbnail with Play icon overlay */}
                <div className="relative w-full h-40 overflow-hidden">
                   <img
                     src={video.thumbnail_url || 'https://placehold.co/600x400/cccccc/ffffff?text=Video'}
                     alt={video.title}
                     className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                   />
                   <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Play size={48} className="text-white fill-white" />
                   </div>
                </div>
                {/* Content */}
                <div className="p-4">
                  <span className="text-xs font-semibold text-blue-400 uppercase">
                    {video.category}
                  </span>
                  <h3 className="text-sm font-bold mt-1 mb-1 group-hover:text-blue-300 transition duration-200 h-10 overflow-hidden">
                    {video.title}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {new Date(video.published_at).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </p>
                </div>
              </a>
            ))}
          </div>
        )}
        
        {/* Message if no videos found */}
        {!loading && !error && videos.length === 0 && (
          <p className="text-center text-gray-500">No videos found.</p>
        )}
      </div>
    </>
  );
}