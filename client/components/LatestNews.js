// This is your new component: /client/components/LatestNews.js

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';

export default function LatestNews() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNews() {
      try {
        const response = await axios.get('http://localhost:5000/api/news/latest');
        setArticles(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching latest news:", err);
        setLoading(false);
      }
    }
    fetchNews();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Section Title */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Latest News</h2>
        <Link href="/news" className="text-sm font-semibold text-blue-400 hover:underline">
          See More
        </Link>
      </div>

      {/* Loading state */}
      {loading && <p>Loading news...</p>}

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {articles.map((article) => (
          <Link 
            href={`/news/${article.slug}`} 
            key={article.article_id}
            className="bg-gray-800 rounded-lg overflow-hidden shadow-lg group"
          >
            {/* Image */}
            <div className="w-full h-40 overflow-hidden">
              <img
                src={article.featured_image_url}
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>

            {/* Content */}
            <div className="p-4">
              <span className="text-xs font-semibold text-blue-400 uppercase">
                {article.category}
              </span>
              <h3 className="text-md font-bold mt-2 h-16">
                {article.title}
              </h3>
              <p className="text-xs text-gray-400 mt-2">
                {new Date(article.published_at).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}